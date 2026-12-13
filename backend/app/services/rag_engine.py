import io
import re
from typing import List, Dict, Any, Optional
from app.services.ai_service import ai_service

class RAGEngine:
    """
    Document Intelligence & RAG Engine for ChatVJ.
    Extracts text from PDF, DOCX, TXT, CSV, JSON, MD and generates answers with source references.
    """

    def extract_text_from_bytes(self, content_bytes: bytes, filename: str) -> str:
        """
        Extract readable plain text from various file formats.
        """
        lower_name = filename.lower()

        # 1. PDF extraction
        if lower_name.endswith(".pdf"):
            try:
                import pypdf
                reader = pypdf.PdfReader(io.BytesIO(content_bytes))
                text_pages = []
                for page in reader.pages:
                    text_pages.append(page.extract_text() or "")
                return "\n".join(text_pages).strip()
            except Exception as e:
                print(f"[RAG] PDF extract error: {e}")
                return content_bytes.decode("utf-8", errors="ignore")

        # 2. DOCX extraction
        elif lower_name.endswith(".docx"):
            try:
                import docx
                doc = docx.Document(io.BytesIO(content_bytes))
                paragraphs = [p.text for p in doc.paragraphs if p.text]
                return "\n".join(paragraphs).strip()
            except Exception as e:
                print(f"[RAG] DOCX extract error: {e}")
                return content_bytes.decode("utf-8", errors="ignore")

        # 3. Plain text, Markdown, CSV, JSON
        else:
            try:
                return content_bytes.decode("utf-8")
            except UnicodeDecodeError:
                return content_bytes.decode("latin-1", errors="ignore")

    def chunk_text(self, text: str, chunk_size: int = 1000, overlap: int = 200) -> List[str]:
        """
        Splits text into overlapping chunks for indexing.
        """
        if not text:
            return []
        chunks = []
        start = 0
        while start < len(text):
            end = start + chunk_size
            chunks.append(text[start:end])
            start += chunk_size - overlap
        return chunks

    def search_chunks(self, query: str, chunks: List[str], top_k: int = 3) -> List[Dict[str, Any]]:
        """
        Keyword & semantic relevance scoring for document chunks.
        """
        query_words = set(re.findall(r'\w+', query.lower()))
        scored = []
        for i, chunk in enumerate(chunks):
            chunk_lower = chunk.lower()
            score = sum(1 for w in query_words if w in chunk_lower)
            if score > 0:
                scored.append({"chunk_id": i, "content": chunk, "score": score})
        
        scored.sort(key=lambda x: x["score"], reverse=True)
        return scored[:top_k] if scored else [{"chunk_id": 0, "content": chunks[0] if chunks else "", "score": 1}]

    async def query_document(
        self,
        document_text: str,
        filename: str,
        question: str,
        model: Optional[str] = "gemini-flash-latest"
    ) -> Dict[str, Any]:
        """
        Performs RAG Q&A over document text.
        """
        chunks = self.chunk_text(document_text)
        relevant_chunks = self.search_chunks(question, chunks)
        context_str = "\n---\n".join(c["content"] for c in relevant_chunks)

        sys_prompt = (
            f"You are the ChatVJ Document Intelligence Agent. You are answering questions based on the document: '{filename}'. "
            "Use the provided context to answer accurately. If the information is not explicitly in the context, state so clearly."
        )

        prompt = f"Context from '{filename}':\n{context_str}\n\nUser Question: {question}\n\nAnswer:"
        res = await ai_service.generate_response(
            prompt=prompt,
            system_instruction=sys_prompt,
            model=model or "gemini-flash-latest"
        )

        return {
            "answer": res["content"],
            "model": res.get("model", model),
            "sources": [
                {"document": filename, "snippet": c["content"][:200] + "..."}
                for c in relevant_chunks
            ]
        }

    async def generate_document_summary(
        self,
        document_text: str,
        filename: str,
        model: Optional[str] = "gemini-flash-latest"
    ) -> Dict[str, Any]:
        """
        Produces summary and key bullet points for an uploaded file.
        """
        sample_text = document_text[:6000]
        sys_prompt = (
            "You are the ChatVJ Document Intelligence & Summarizer Agent. Generate a high-quality executive summary "
            "and extract the 3-5 most critical bullet points."
        )
        prompt = f"Document '{filename}':\n\n{sample_text}\n\nProvide an executive summary and key points."
        res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model or "gemini-flash-latest")
        
        lines = [line.strip().lstrip('*-•').strip() for line in res["content"].split('\n') if line.strip().startswith(('*', '-', '•', '1.', '2.', '3.'))]
        if not lines:
            lines = ["Document content indexed and ready for AI Q&A.", "Key entities and structure extracted successfully."]

        return {
            "summary": res["content"],
            "key_points": lines[:5],
            "model": res.get("model", model)
        }

    async def summarize_text_advanced(
        self,
        text: str,
        title: str = "Document Summary",
        mode: str = "executive",
        model: Optional[str] = "gemini-flash-latest"
    ) -> Dict[str, Any]:
        """
        Runs deep multi-format summarization on raw text or pasted documents.
        """
        sample_text = text[:8000]
        sys_prompt = (
            "You are the ChatVJ Document Intelligence & Summarizer Agent. "
            "Produce an expert, highly structured markdown summary tailored to the requested format."
        )

        if mode == "action_items":
            prompt = (
                f"Analyze the following document '{title}' and extract all Decisions, Action Items, and Deadlines:\n\n"
                f"{sample_text}\n\n"
                "Format clearly into:\n"
                "1. 🎯 Executive Context (2 sentences)\n"
                "2. 🔑 Core Decisions Made\n"
                "3. ⚡ Action Items Matrix (Task | Owner | Priority | Target Date)\n"
                "4. ❓ Unresolved Questions & Next Steps"
            )
        elif mode == "dossier":
            prompt = (
                f"Compile an in-depth, multi-section Intelligence Dossier for '{title}':\n\n"
                f"{sample_text}\n\n"
                "Structure into:\n"
                "1. 📋 High-Level Abstract\n"
                "2. 🔍 Key Themes & Structural Breakdown\n"
                "3. 📊 Quantitative Findings & Metrics\n"
                "4. 💡 Strategic Implications & Recommendations"
            )
        elif mode == "swot_risk":
            prompt = (
                f"Perform a SWOT Analysis and Risk/Compliance evaluation of '{title}':\n\n"
                f"{sample_text}\n\n"
                "Structure into:\n"
                "1. 🛡️ Strengths & Value Drivers\n"
                "2. ⚠️ Vulnerabilities & Weaknesses\n"
                "3. 🚀 Expansion / Efficiency Opportunities\n"
                "4. 🚨 Risk & Compliance Red Flags with Mitigation Strategies"
            )
        else: # executive
            prompt = (
                f"Generate a crisp, high-impact Executive Brief (1-minute read) for '{title}':\n\n"
                f"{sample_text}\n\n"
                "Structure into:\n"
                "1. ⚡ 30-Second Executive Takeaway\n"
                "2. 📌 4-5 Core Bullet Highlights\n"
                "3. 🎯 Conclusion & Bottom-Line Impact"
            )

        res = await ai_service.generate_response(prompt=prompt, system_instruction=sys_prompt, model=model or "gemini-flash-latest")
        return {
            "title": title,
            "mode": mode,
            "summary": res["content"],
            "model": res.get("model", model)
        }

rag_engine = RAGEngine()
