import os
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, Form
from pydantic import BaseModel
from typing import Optional, List
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc
from app.db.session import get_db
from app.models.document import Document
from app.services.rag_engine import rag_engine
from app.core.config import settings

router = APIRouter()

class DocumentQueryRequest(BaseModel):
    question: str
    model: Optional[str] = "gemini-flash-latest"

class SummarizeTextRequest(BaseModel):
    text: str
    title: Optional[str] = "Pasted Document"
    mode: Optional[str] = "executive" # executive, action_items, dossier, swot_risk
    model: Optional[str] = "gemini-flash-latest"
    save_as_doc: Optional[bool] = False

@router.get("/")
async def list_documents(db: AsyncSession = Depends(get_db)):
    user_id = 1
    res = await db.execute(
        select(Document).where(Document.user_id == user_id).order_by(desc(Document.created_at))
    )
    docs = res.scalars().all()
    return [
        {
            "id": d.id,
            "filename": d.filename,
            "file_type": d.file_type,
            "file_size": d.file_size,
            "summary": d.summary,
            "key_points": d.key_points or [],
            "tags": d.tags or [],
            "is_favorite": bool(d.is_favorite),
            "created_at": d.created_at.isoformat() if d.created_at else None
        }
        for d in docs
    ]

@router.post("/summarize_text")
async def summarize_text(req: SummarizeTextRequest, db: AsyncSession = Depends(get_db)):
    user_id = 1
    if not req.text or not req.text.strip():
        raise HTTPException(status_code=400, detail="Text content cannot be empty")

    res = await rag_engine.summarize_text_advanced(
        text=req.text,
        title=req.title or "Pasted Document",
        mode=req.mode or "executive",
        model=req.model or "gemini-flash-latest"
    )

    saved_doc = None
    if req.save_as_doc:
        tags = ["Pasted", req.mode.upper()]
        new_doc = Document(
            user_id=user_id,
            filename=f"{req.title or 'Pasted Summary'}.txt",
            file_type="txt",
            file_size=len(req.text.encode('utf-8')),
            extracted_text=req.text,
            summary=res["summary"],
            key_points=[f"Summarized in {req.mode} mode"],
            tags=tags,
            is_favorite=0
        )
        db.add(new_doc)
        await db.commit()
        await db.refresh(new_doc)
        saved_doc = {"id": new_doc.id, "filename": new_doc.filename}

    return {
        "title": req.title,
        "mode": req.mode,
        "summary": res["summary"],
        "model": res.get("model", "gemini-flash-latest"),
        "saved_doc": saved_doc
    }

@router.post("/upload")
async def upload_document(
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    user_id = 1
    filename = file.filename or "uploaded_file.txt"
    ext = filename.split(".")[-1].lower() if "." in filename else "txt"
    
    # Read file content
    content_bytes = await file.read()
    file_size = len(content_bytes)

    # Extract text using RAG engine
    extracted_text = rag_engine.extract_text_from_bytes(content_bytes, filename)

    # Generate initial summary & key points
    summary_data = await rag_engine.generate_document_summary(extracted_text, filename)

    # Auto tag
    tags = [ext.upper()]
    if "report" in filename.lower():
        tags.append("Report")
    if "architecture" in filename.lower() or "tech" in filename.lower():
        tags.append("Tech")

    new_doc = Document(
        user_id=user_id,
        filename=filename,
        file_type=ext,
        file_size=file_size,
        extracted_text=extracted_text,
        summary=summary_data["summary"],
        key_points=summary_data["key_points"],
        tags=tags,
        is_favorite=0
    )
    db.add(new_doc)
    await db.commit()
    await db.refresh(new_doc)

    return {
        "id": new_doc.id,
        "filename": new_doc.filename,
        "file_type": new_doc.file_type,
        "file_size": new_doc.file_size,
        "summary": new_doc.summary,
        "key_points": new_doc.key_points,
        "tags": new_doc.tags,
        "is_favorite": False,
        "created_at": new_doc.created_at.isoformat() if new_doc.created_at else None
    }

@router.get("/{doc_id}")
async def get_document(doc_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Document).where(Document.id == doc_id))
    doc = res.scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    return {
        "id": doc.id,
        "filename": doc.filename,
        "file_type": doc.file_type,
        "file_size": doc.file_size,
        "extracted_text": doc.extracted_text,
        "summary": doc.summary,
        "key_points": doc.key_points or [],
        "tags": doc.tags or [],
        "is_favorite": bool(doc.is_favorite),
        "created_at": doc.created_at.isoformat() if doc.created_at else None
    }

@router.post("/{doc_id}/query")
async def query_document(doc_id: int, req: DocumentQueryRequest, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Document).where(Document.id == doc_id))
    doc = res.scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    result = await rag_engine.query_document(
        document_text=doc.extracted_text or "",
        filename=doc.filename,
        question=req.question,
        model=req.model or "gemini-flash-latest"
    )
    return result

@router.put("/{doc_id}/favorite")
async def toggle_favorite(doc_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Document).where(Document.id == doc_id))
    doc = res.scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    doc.is_favorite = 0 if doc.is_favorite else 1
    await db.commit()
    return {"id": doc.id, "is_favorite": bool(doc.is_favorite)}

@router.delete("/{doc_id}")
async def delete_document(doc_id: int, db: AsyncSession = Depends(get_db)):
    res = await db.execute(select(Document).where(Document.id == doc_id))
    doc = res.scalars().first()
    if not doc:
        raise HTTPException(status_code=404, detail="Document not found")

    await db.delete(doc)
    await db.commit()
    return {"message": "Document deleted successfully"}
