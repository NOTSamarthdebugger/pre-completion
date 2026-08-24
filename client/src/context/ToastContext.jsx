import React, { createContext, useContext, useState, useCallback } from 'react';
import { CheckCircle2, AlertTriangle, AlertCircle, Info, X } from 'lucide-react';

const ToastContext = createContext(null);

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 4000) => {
    const id = Date.now() + Math.random().toString(36).substring(2, 9);
    setToasts((prev) => [...prev, { id, message, type }]);

    if (duration > 0) {
      setTimeout(() => {
        removeToast(id);
      }, duration);
    }
  }, []);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ addToast, removeToast }}>
      {children}
      {/* Toast Notification Container */}
      <div className="fixed bottom-20 md:bottom-6 right-4 md:right-6 z-50 flex flex-col space-y-3 max-w-sm w-full pointer-events-none">
        {toasts.map((toast) => {
          const typeStyles = {
            success: 'bg-emerald-600 text-white border-emerald-500 shadow-emerald-500/20',
            warning: 'bg-amber-500 text-white border-amber-400 shadow-amber-500/20',
            danger: 'bg-rose-600 text-white border-rose-500 shadow-rose-500/20',
            info: 'bg-slate-800 text-white border-slate-700 shadow-slate-900/20',
          };

          const icons = {
            success: <CheckCircle2 className="w-5 h-5 flex-shrink-0" />,
            warning: <AlertTriangle className="w-5 h-5 flex-shrink-0" />,
            danger: <AlertCircle className="w-5 h-5 flex-shrink-0" />,
            info: <Info className="w-5 h-5 flex-shrink-0" />,
          };

          return (
            <div
              key={toast.id}
              className={`pointer-events-auto flex items-center justify-between p-4 rounded-2xl shadow-xl border text-sm font-medium transition-all duration-300 transform translate-y-0 animate-in fade-in slide-in-from-bottom-5 ${
                typeStyles[toast.type] || typeStyles.info
              }`}
            >
              <div className="flex items-center space-x-3 pr-2">
                {icons[toast.type] || icons.info}
                <span className="leading-snug">{toast.message}</span>
              </div>
              <button
                onClick={() => removeToast(toast.id)}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors flex-shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
