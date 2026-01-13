import { useState, useCallback } from 'react';
import Toast from './Toast.jsx';

/**
 * Toast Container Component
 * Manages multiple toast notifications
 */
let toastIdCounter = 0;

const ToastContainer = () => {
  const [toasts, setToasts] = useState([]);

  // Expose addToast function globally
  if (typeof window !== 'undefined') {
    window.showToast = useCallback((message, type = 'info', duration = 5000) => {
      const id = toastIdCounter++;
      setToasts((prev) => [...prev, { id, message, type, duration }]);
    }, []);
  }

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2 pointer-events-none">
      {toasts.map((toast) => (
        <div key={toast.id} className="pointer-events-auto">
          <Toast
            message={toast.message}
            type={toast.type}
            duration={toast.duration}
            onClose={() => removeToast(toast.id)}
          />
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;

