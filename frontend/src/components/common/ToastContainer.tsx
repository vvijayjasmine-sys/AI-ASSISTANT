import React from 'react';
import { useWorkspace } from '../../context/WorkspaceContext';
import { CheckCircle2, AlertCircle, Info, AlertTriangle, X } from 'lucide-react';

export default function ToastContainer() {
  const { toasts, removeToast } = useWorkspace();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        let icon = <Info size={18} color="var(--primary)" />;
        if (toast.type === 'success') icon = <CheckCircle2 size={18} color="var(--success)" />;
        if (toast.type === 'error') icon = <AlertCircle size={18} color="var(--danger)" />;
        if (toast.type === 'warning') icon = <AlertTriangle size={18} color="var(--warning)" />;

        return (
          <div key={toast.id} className="toast-item">
            {icon}
            <div style={{ flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{toast.title}</div>
              {toast.message && (
                <div style={{ fontSize: '0.775rem', color: 'var(--text-muted)' }}>
                  {toast.message}
                </div>
              )}
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-dim)' }}
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
