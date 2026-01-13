import { LucideIcon } from 'lucide-react';

/**
 * Empty State Component
 * Reusable empty state with icon, message, and optional action button
 */
const EmptyState = ({
  icon: Icon,
  title,
  message,
  actionLabel,
  onAction,
  className = '',
}) => {
  return (
    <div className={`bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center ${className}`}>
      {Icon && (
        <Icon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      )}
      {title && (
        <h3 className="text-xl font-bold text-text-primary mb-2">{title}</h3>
      )}
      {message && (
        <p className="text-text-secondary mb-6 max-w-md mx-auto">{message}</p>
      )}
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2 min-h-[44px]"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export default EmptyState;

