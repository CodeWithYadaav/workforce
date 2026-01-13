import { Loader2 } from 'lucide-react';

/**
 * Loading Spinner Component
 * Reusable loading indicator with customizable size and message
 */
const LoadingSpinner = ({ 
  size = 'md', 
  message = 'Loading...', 
  fullScreen = false,
  className = '' 
}) => {
  const sizeClasses = {
    sm: 'w-8 h-8',
    md: 'w-16 h-16',
    lg: 'w-24 h-24',
  };

  const spinnerSize = sizeClasses[size] || sizeClasses.md;

  if (fullScreen) {
    return (
      <div className={`flex items-center justify-center min-h-screen bg-bg-secondary ${className}`}>
        <div className="text-center">
          <div className={`${spinnerSize} border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4`}></div>
          <p className="text-text-secondary text-lg">{message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`flex items-center justify-center ${className}`}>
      <div className="text-center">
        <div className={`${spinnerSize} border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4`}></div>
        {message && <p className="text-text-secondary">{message}</p>}
      </div>
    </div>
  );
};

export default LoadingSpinner;

