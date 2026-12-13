import React, { useState, useEffect } from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { api } from '../../services/api';
import MarkdownRenderer from '../common/MarkdownRenderer';
import {
  CheckSquare,
  Plus,
  Search,
  Sparkles,
  Clock,
  Tag,
  Check,
  Trash2,
  Edit2,
  X,
  ListFilter,
  Layers,
  ChevronDown
} from 'lucide-react';

export default function TasksWorkspace() {
  const { addToast } = useWorkspace();
  const [tasks, setTasks] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('ALL');
  const [viewMode, setViewMode] = useState<'kanban' | 'list'>('kanban');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTaskId, setEditingTaskId] = useState<number | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formPriority, setFormPriority] = useState('medium');
  const [formCategory, setFormCategory] = useState('General');
  const [formSubtasks, setFormSubtasks] = useState<Array<{ id: number; title: string; completed: boolean }>>([]);
  const [isAiBreakingDown, setIsAiBreakingDown] = useState(false);

  // Eisenhower Matrix AI modal
  const [isPrioritizing, setIsPrioritizing] = useState(false);
  const [priorityAnalysis, setPriorityAnalysis] = useState<string | null>(null);

  const loadTasks = async () => {
    try {
      const res = await api.listTasks();
      if (Array.isArray(res)) setTasks(res);
    } catch {
      // Fallback
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const handleOpenCreate = () => {
    setEditingTaskId(null);
    setFormTitle('');
    setFormDesc('');
    setFormPriority('medium');
    setFormCategory('General');
    setFormSubtasks([]);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (task: any) => {
    setEditingTaskId(task.id);
    setFormTitle(task.title);
    setFormDesc(task.description || '');
    setFormPriority(task.priority || 'medium');
    setFormCategory(task.category || 'General');
    setFormSubtasks(task.subtasks || []);
    setIsModalOpen(true);
  };

  const handleSaveTask = async () => {
    if (!formTitle.trim()) return;
    try {
      if (editingTaskId) {
        await api.updateTask(editingTaskId, {
          title: formTitle,
          description: formDesc,
          priority: formPriority,
          category: formCategory,
          subtasks: formSubtasks
        });
        addToast({ title: 'Task Updated', type: 'success' });
      } else {
        await api.createTask({
          title: formTitle,
          description: formDesc,
          priority: formPriority,
          category: formCategory,
          subtasks: formSubtasks
        });
        addToast({ title: 'Task Created', type: 'success' });
      }
      setIsModalOpen(false);
      loadTasks();
    } catch {
      addToast({ title: 'Failed to save task', type: 'error' });
    }
  };

  const handleToggleStatus = async (task: any, nextStatus: string) => {
    await api.updateTask(task.id, { status: nextStatus });
    setTasks(prev => prev.map(t => (t.id === task.id ? { ...t, status: nextStatus } : t)));
    addToast({ title: `Moved to ${nextStatus.replace('_', ' ')}`, type: 'info' });
  };

  const handleToggleSubtask = async (task: any, subtaskId: number) => {
    const updatedSubtasks = task.subtasks.map((st: any) =>
      st.id === subtaskId ? { ...st, completed: !st.completed } : st
    );
    await api.updateTask(task.id, { subtasks: updatedSubtasks });
    setTasks(prev => prev.map(t => (t.id === task.id ? { ...t, subtasks: updatedSubtasks } : t)));
  };

  const handleDeleteTask = async (id: number) => {
    await api.deleteTask(id);
    setTasks(prev => prev.filter(t => t.id !== id));
    setIsModalOpen(false);
    addToast({ title: 'Task deleted', type: 'info' });
  };

  const handleAiBreakdown = async () => {
    if (!formTitle.trim() || isAiBreakingDown) return;
    setIsAiBreakingDown(true);
    try {
      const res = await api.aiBreakdownTask(formTitle, formDesc);
      if (res && res.subtasks) {
        setFormSubtasks(res.subtasks);
        addToast({ title: 'Subtasks Generated', message: 'AI added step-by-step subtasks.', type: 'success' });
      }
    } catch {
      addToast({ title: 'AI Breakdown failed', type: 'error' });
    } finally {
      setIsAiBreakingDown(false);
    }
  };

  const handleAiPrioritize = async () => {
    setIsPrioritizing(true);
    try {
      const res = await api.executeTool('daily_planner', {
        tasks: tasks.map(t => `${t.title} (${t.priority})`).join(', ')
      });
      setPriorityAnalysis(res.result);
    } catch {
      addToast({ title: 'Prioritization failed', type: 'error' });
    } finally {
      setIsPrioritizing(false);
    }
  };

  const filteredTasks = tasks.filter(t => {
    const matchSearch = t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));
    if (selectedPriority === 'ALL') return matchSearch;
    return matchSearch && t.priority?.toLowerCase() === selectedPriority.toLowerCase();
  });

  const getPriorityColor = (p: string) => {
    if (p === 'urgent') return 'var(--danger)';
    if (p === 'high') return 'var(--warning)';
    if (p === 'medium') return 'var(--primary)';
    return 'var(--text-dim)';
  };

  const todoTasks = filteredTasks.filter(t => t.status === 'todo');
  const inProgressTasks = filteredTasks.filter(t => t.status === 'in_progress');
  const completedTasks = filteredTasks.filter(t => t.status === 'completed');

  return (
    <div className="view-container">
      {/* Header and Controls */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '1rem',
          backgroundColor: 'var(--bg-card)',
          border: '1px solid var(--border-light)',
          borderRadius: '1.25rem',
          padding: '1rem 1.5rem',
          marginBottom: '1.5rem',
          boxShadow: 'var(--shadow-sm)'
        }}
      >
        {/* Search */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            backgroundColor: 'var(--bg-subtle)',
            borderRadius: '0.65rem',
            padding: '0.45rem 0.875rem',
            width: '260px'
          }}
        >
          <Search size={15} color="var(--text-dim)" />
          <input
            type="text"
            placeholder="Filter tasks..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            style={{ border: 'none', outline: 'none', background: 'transparent', width: '100%', fontSize: '0.85rem', color: 'var(--text-main)' }}
          />
        </div>

        {/* Priority Filter */}
        <div style={{ display: 'flex', gap: '0.3rem' }}>
          {['ALL', 'URGENT', 'HIGH', 'MEDIUM', 'LOW'].map(p => (
            <button
              key={p}
              onClick={() => setSelectedPriority(p)}
              style={{
                padding: '0.35rem 0.65rem',
                borderRadius: '0.5rem',
                fontSize: '0.75rem',
                fontWeight: 600,
                border: '1px solid var(--border-light)',
                backgroundColor: selectedPriority === p ? 'var(--primary)' : 'var(--bg-subtle)',
                color: selectedPriority === p ? 'white' : 'var(--text-muted)',
                cursor: 'pointer'
              }}
            >
              {p}
            </button>
          ))}
        </div>

        {/* Actions & View Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={handleAiPrioritize}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.35rem',
              padding: '0.5rem 0.875rem',
              backgroundColor: 'var(--primary-light)',
              color: 'var(--primary)',
              border: 'none',
              borderRadius: '0.65rem',
              fontWeight: 600,
              fontSize: '0.825rem',
              cursor: 'pointer'
            }}
          >
            <Sparkles size={14} />
            <span>AI Prioritize</span>
          </button>

          <button
            onClick={handleOpenCreate}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.4rem',
              padding: '0.5rem 1rem',
              backgroundColor: 'var(--primary)',
              color: 'white',
              border: 'none',
              borderRadius: '0.65rem',
              fontWeight: 600,
              fontSize: '0.825rem',
              cursor: 'pointer',
              boxShadow: '0 4px 10px var(--primary-glow)'
            }}
          >
            <Plus size={16} />
            <span>Add Task</span>
          </button>
        </div>
      </div>

      {/* Kanban Board Columns */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.25rem', alignItems: 'flex-start' }}>
        {/* Column 1: TODO */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.25rem',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--primary)' }}></div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>To Do</span>
            </div>
            <span className="nav-badge">{todoTasks.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {todoTasks.map(t => (
              <TaskCard
                key={t.id}
                task={t}
                onEdit={handleOpenEdit}
                onToggleSubtask={handleToggleSubtask}
                onMoveStatus={handleToggleStatus}
              />
            ))}
          </div>
        </div>

        {/* Column 2: IN PROGRESS */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.25rem',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#F59E0B' }}></div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>In Progress</span>
            </div>
            <span className="nav-badge">{inProgressTasks.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {inProgressTasks.map(t => (
              <TaskCard
                key={t.id}
                task={t}
                onEdit={handleOpenEdit}
                onToggleSubtask={handleToggleSubtask}
                onMoveStatus={handleToggleStatus}
              />
            ))}
          </div>
        </div>

        {/* Column 3: COMPLETED */}
        <div
          style={{
            backgroundColor: 'var(--bg-card)',
            border: '1px solid var(--border-light)',
            borderRadius: '1.25rem',
            padding: '1.25rem',
            boxShadow: 'var(--shadow-sm)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <div style={{ width: '10px', height: '10px', borderRadius: '50%', backgroundColor: 'var(--success)' }}></div>
              <span style={{ fontWeight: 700, fontSize: '0.95rem' }}>Completed</span>
            </div>
            <span className="nav-badge">{completedTasks.length}</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
            {completedTasks.map(t => (
              <TaskCard
                key={t.id}
                task={t}
                onEdit={handleOpenEdit}
                onToggleSubtask={handleToggleSubtask}
                onMoveStatus={handleToggleStatus}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Task Create/Edit Modal */}
      {isModalOpen && (
        <div className="modal-overlay" onClick={() => setIsModalOpen(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '580px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1.25rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
              <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                {editingTaskId ? 'Edit Task' : 'Create New Task'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Title *</label>
                <input
                  type="text"
                  placeholder="Task title..."
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.875rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.9rem'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Description</label>
                <textarea
                  placeholder="Detailed task description..."
                  value={formDesc}
                  onChange={e => setFormDesc(e.target.value)}
                  rows={2}
                  style={{
                    width: '100%',
                    padding: '0.65rem 0.875rem',
                    borderRadius: '0.65rem',
                    border: '1px solid var(--border-light)',
                    backgroundColor: 'var(--bg-subtle)',
                    color: 'var(--text-main)',
                    fontSize: '0.85rem'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.75rem' }}>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Priority</label>
                  <select
                    value={formPriority}
                    onChange={e => setFormPriority(e.target.value)}
                    style={{
                      width: '100%',
                      padding: '0.6rem',
                      borderRadius: '0.65rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem'
                    }}
                  >
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent Priority</option>
                  </select>
                </div>
                <div>
                  <label style={{ display: 'block', fontSize: '0.8rem', fontWeight: 600, marginBottom: '0.35rem' }}>Category</label>
                  <input
                    type="text"
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value)}
                    placeholder="General, Dev, Design..."
                    style={{
                      width: '100%',
                      padding: '0.6rem',
                      borderRadius: '0.65rem',
                      border: '1px solid var(--border-light)',
                      backgroundColor: 'var(--bg-subtle)',
                      color: 'var(--text-main)',
                      fontSize: '0.85rem'
                    }}
                  />
                </div>
              </div>

              {/* Subtasks Section with AI Breakdown Action */}
              <div style={{ backgroundColor: 'var(--bg-subtle)', padding: '1rem', borderRadius: '0.75rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '0.75rem' }}>
                  <span style={{ fontWeight: 700, fontSize: '0.85rem' }}>Subtasks</span>
                  <button
                    type="button"
                    onClick={handleAiBreakdown}
                    disabled={isAiBreakingDown || !formTitle.trim()}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.3rem',
                      padding: '0.35rem 0.65rem',
                      borderRadius: '0.5rem',
                      backgroundColor: 'var(--primary-light)',
                      color: 'var(--primary)',
                      border: 'none',
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      cursor: isAiBreakingDown || !formTitle.trim() ? 'not-allowed' : 'pointer'
                    }}
                  >
                    <Sparkles size={13} />
                    <span>{isAiBreakingDown ? 'Generating...' : '⚡ AI Breakdown'}</span>
                  </button>
                </div>

                {formSubtasks.length === 0 ? (
                  <div style={{ fontSize: '0.775rem', color: 'var(--text-dim)', textAlign: 'center', padding: '0.5rem 0' }}>
                    Click &ldquo;AI Breakdown&rdquo; to auto-generate actionable subtasks.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                    {formSubtasks.map((st, idx) => (
                      <div key={st.id || idx} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.825rem' }}>
                        <input
                          type="checkbox"
                          checked={st.completed}
                          onChange={() => {
                            setFormSubtasks(prev =>
                              prev.map((s, i) => (i === idx ? { ...s, completed: !s.completed } : s))
                            );
                          }}
                        />
                        <span style={{ textDecoration: st.completed ? 'line-through' : 'none' }}>{st.title}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Modal Buttons */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '0.5rem' }}>
                {editingTaskId ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteTask(editingTaskId)}
                    style={{ background: 'none', border: 'none', color: 'var(--danger)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.85rem' }}
                  >
                    <Trash2 size={15} /> Delete
                  </button>
                ) : <div />}

                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    style={{ padding: '0.5rem 1rem', borderRadius: '0.65rem', border: '1px solid var(--border-light)', backgroundColor: 'transparent', cursor: 'pointer' }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTask}
                    disabled={!formTitle.trim()}
                    style={{
                      padding: '0.5rem 1.25rem',
                      borderRadius: '0.65rem',
                      border: 'none',
                      backgroundColor: 'var(--primary)',
                      color: 'white',
                      fontWeight: 600,
                      cursor: !formTitle.trim() ? 'not-allowed' : 'pointer'
                    }}
                  >
                    {editingTaskId ? 'Save Task' : 'Create Task'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* AI Prioritization Modal */}
      {priorityAnalysis && (
        <div className="modal-overlay" onClick={() => setPriorityAnalysis(null)}>
          <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '640px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '1rem', paddingBottom: '0.75rem', borderBottom: '1px solid var(--border-light)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <Sparkles size={18} color="var(--primary)" />
                <h3 style={{ fontSize: '1.2rem', fontWeight: 800 }}>Eisenhower Priority Matrix</h3>
              </div>
              <button onClick={() => setPriorityAnalysis(null)} style={{ background: 'none', border: 'none', cursor: 'pointer' }}>
                <X size={18} />
              </button>
            </div>
            <MarkdownRenderer content={priorityAnalysis} />
          </div>
        </div>
      )}
    </div>
  );
}

function TaskCard({ task, onEdit, onToggleSubtask, onMoveStatus }: any) {
  const completedSubtasks = task.subtasks?.filter((s: any) => s.completed).length || 0;
  const totalSubtasks = task.subtasks?.length || 0;

  return (
    <div
      style={{
        backgroundColor: 'var(--bg-subtle)',
        border: '1px solid var(--border-light)',
        borderRadius: '0.875rem',
        padding: '1rem',
        boxShadow: '0 2px 5px rgba(0,0,0,0.02)',
        transition: 'transform 0.15s ease'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '0.45rem' }}>
        <span
          style={{
            fontSize: '0.7rem',
            fontWeight: 700,
            color: task.priority === 'urgent' ? 'var(--danger)' : task.priority === 'high' ? '#D97706' : 'var(--primary)',
            textTransform: 'uppercase',
            backgroundColor: 'rgba(0,0,0,0.05)',
            padding: '0.15rem 0.45rem',
            borderRadius: '0.35rem'
          }}
        >
          {task.priority}
        </span>

        <button
          onClick={() => onEdit(task)}
          style={{ background: 'none', border: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}
          title="Edit"
        >
          <Edit2 size={13} />
        </button>
      </div>

      <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text-main)', marginBottom: '0.35rem' }}>
        {task.title}
      </div>

      {task.description && (
        <p style={{ fontSize: '0.775rem', color: 'var(--text-muted)', marginBottom: '0.65rem' }}>
          {task.description}
        </p>
      )}

      {/* Subtasks checklist */}
      {totalSubtasks > 0 && (
        <div style={{ marginBottom: '0.75rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.725rem', color: 'var(--text-dim)', marginBottom: '0.25rem' }}>
            <span>Subtasks</span>
            <span>{completedSubtasks}/{totalSubtasks}</span>
          </div>
          <div style={{ width: '100%', height: '4px', backgroundColor: 'var(--border-light)', borderRadius: '2px', overflow: 'hidden', marginBottom: '0.5rem' }}>
            <div style={{ width: `${(completedSubtasks / totalSubtasks) * 100}%`, height: '100%', backgroundColor: 'var(--success)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.2rem' }}>
            {task.subtasks.map((st: any) => (
              <div
                key={st.id}
                onClick={() => onToggleSubtask(task, st.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '0.35rem',
                  fontSize: '0.75rem',
                  color: st.completed ? 'var(--text-dim)' : 'var(--text-main)',
                  cursor: 'pointer'
                }}
              >
                <div
                  style={{
                    width: '12px',
                    height: '12px',
                    borderRadius: '3px',
                    border: '1px solid var(--border-light)',
                    backgroundColor: st.completed ? 'var(--success)' : 'transparent',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                >
                  {st.completed && <Check size={10} color="white" />}
                </div>
                <span style={{ textDecoration: st.completed ? 'line-through' : 'none' }}>{st.title}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Status Switcher Row */}
      <div style={{ display: 'flex', gap: '0.25rem', paddingTop: '0.5rem', borderTop: '1px solid var(--border-light)' }}>
        {task.status !== 'todo' && (
          <button
            onClick={() => onMoveStatus(task, 'todo')}
            style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid var(--border-light)', background: 'transparent', cursor: 'pointer' }}
          >
            &larr; To Do
          </button>
        )}
        {task.status !== 'in_progress' && (
          <button
            onClick={() => onMoveStatus(task, 'in_progress')}
            style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid var(--border-light)', background: 'transparent', cursor: 'pointer' }}
          >
            In Progress
          </button>
        )}
        {task.status !== 'completed' && (
          <button
            onClick={() => onMoveStatus(task, 'completed')}
            style={{ fontSize: '0.7rem', padding: '0.2rem 0.5rem', borderRadius: '0.35rem', border: '1px solid var(--border-light)', background: 'transparent', cursor: 'pointer', color: 'var(--success)' }}
          >
            Complete &rarr;
          </button>
        )}
      </div>
    </div>
  );
}
