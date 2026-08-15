import React from 'react';
import { useHabits } from '../context/HabitsContext';
import { Zap, Trophy, CheckCircle, Info, X } from 'lucide-react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useHabits();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" role="status" aria-live="polite">
      {toasts.map((toast) => {
        let IconComponent = Info;
        let className = 'toast';

        if (toast.type === 'xp') {
          IconComponent = Zap;
          className = 'toast xp';
        } else if (toast.type === 'achievement') {
          IconComponent = Trophy;
          className = 'toast xp';
        } else if (toast.type === 'success') {
          IconComponent = CheckCircle;
          className = 'toast success';
        }

        return (
          <div key={toast.id} className={className}>
            <IconComponent
              size={18}
              color={toast.type === 'xp' || toast.type === 'achievement' ? '#d97706' : toast.type === 'success' ? '#059669' : '#4f46e5'}
            />
            <div style={{ flex: 1, fontWeight: 500 }}>{toast.message}</div>
            <button
              type="button"
              className="btn-icon"
              onClick={() => removeToast(toast.id)}
              style={{ padding: '2px' }}
              aria-label="Dismiss toast"
            >
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
};
