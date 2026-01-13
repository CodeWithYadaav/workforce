import { useEffect, useState } from 'react';
import { CheckCircle2, AlertCircle, X, Info } from 'lucide-react';

/**
 * Toast Notification Component
 * Displays temporary success/error/info messages
 */
const Toast = ({ message, type = 'info', duration = 5000, onClose }) => {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
      setTimeout(() => {
        if (onClose) onClose();
      }, 300);
    }, duration);

    return () => clearTimeout(timer);
  }, [duration, onClose]);

  const typeConfig = {
    success: {
      bg: 'bg-success-green',
      icon: CheckCircle2,
      border: 'border-success-green',
    },
    error: {
      bg: 'bg-danger-red',
      icon: AlertCircle,
      border: 'border-danger-red',
    },
    info: {
      bg: 'bg-primary-blue',
      icon: Info,
      border: 'border-primary-blue',
    },
    warning: {
      bg: 'bg-warning-orange',
      icon: AlertCircle,
      border: 'border-warning-orange',
    },
  };

  const config = typeConfig[type] || typeConfig.info;
  const Icon = config.icon;

  return (
    <div
      className={`fixed top-4 right-4 ${config.bg} text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md transform transition-all duration-300 ${
        isVisible ? 'translate-x-0 opacity-100' : 'translate-x-full opacity-0'
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon className="w-5 h-5 flex-shrink-0" />
        <p className="flex-1 font-medium">{message}</p>
        <button
          onClick={() => {
            setIsVisible(false);
            setTimeout(() => {
              if (onClose) onClose();
            }, 300);
          }}
          className="p-1 hover:bg-white/20 rounded transition-all"
          aria-label="Close"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};

export default Toast;

