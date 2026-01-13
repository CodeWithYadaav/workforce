/**
 * Error Handler Utilities
 * Centralized error handling and user-friendly error messages
 */

/**
 * Handle localStorage errors gracefully
 */
export const handleStorageError = (error, operation = 'operation') => {
  console.error(`Storage error during ${operation}:`, error);
  
  if (error.name === 'QuotaExceededError') {
    return {
      success: false,
      message: 'Storage limit exceeded. Please clear some data or contact support.',
    };
  }
  
  if (error.name === 'SecurityError') {
    return {
      success: false,
      message: 'Storage access denied. Please check browser settings.',
    };
  }
  
  return {
    success: false,
    message: `Failed to ${operation}. Please try again or refresh the page.`,
  };
};

/**
 * Handle network errors
 */
export const handleNetworkError = (error) => {
  console.error('Network error:', error);
  
  if (!navigator.onLine) {
    return {
      success: false,
      message: 'No internet connection. Please check your network and try again.',
    };
  }
  
  return {
    success: false,
    message: 'Network error occurred. Please try again.',
  };
};

/**
 * Handle validation errors
 */
export const handleValidationError = (errors) => {
  const firstError = Object.values(errors)[0];
  return {
    success: false,
    message: firstError || 'Please fix the validation errors',
    errors,
  };
};

/**
 * Handle generic errors with user-friendly messages
 */
export const handleError = (error, context = 'operation') => {
  console.error(`Error in ${context}:`, error);
  
  // Handle known error types
  if (error?.message) {
    return {
      success: false,
      message: error.message,
    };
  }
  
  // Generic error message
  return {
    success: false,
    message: `An unexpected error occurred during ${context}. Please try again.`,
  };
};

/**
 * Show error toast/notification (can be enhanced with a toast library)
 */
export const showError = (message, duration = 5000) => {
  // For now, we'll use alert, but this can be replaced with a toast library
  // In production, consider using react-hot-toast or similar
  if (typeof window !== 'undefined') {
    // Create a temporary error notification
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-danger-red text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, duration);
  }
};

/**
 * Show success notification
 */
export const showSuccess = (message, duration = 3000) => {
  if (typeof window !== 'undefined') {
    const notification = document.createElement('div');
    notification.className = 'fixed top-4 right-4 bg-success-green text-white px-6 py-4 rounded-lg shadow-lg z-50 max-w-md';
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.opacity = '0';
      notification.style.transition = 'opacity 0.3s';
      setTimeout(() => {
        document.body.removeChild(notification);
      }, 300);
    }, duration);
  }
};

/**
 * Safe JSON parse with error handling
 */
export const safeJsonParse = (jsonString, defaultValue = null) => {
  try {
    return JSON.parse(jsonString);
  } catch (error) {
    console.error('JSON parse error:', error);
    return defaultValue;
  }
};

/**
 * Safe localStorage operations
 */
export const safeLocalStorage = {
  getItem: (key, defaultValue = null) => {
    try {
      const item = localStorage.getItem(key);
      return item ? safeJsonParse(item, defaultValue) : defaultValue;
    } catch (error) {
      handleStorageError(error, `reading ${key}`);
      return defaultValue;
    }
  },
  
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return { success: true };
    } catch (error) {
      return handleStorageError(error, `saving ${key}`);
    }
  },
  
  removeItem: (key) => {
    try {
      localStorage.removeItem(key);
      return { success: true };
    } catch (error) {
      return handleStorageError(error, `removing ${key}`);
    }
  },
  
  clear: () => {
    try {
      localStorage.clear();
      return { success: true };
    } catch (error) {
      return handleStorageError(error, 'clearing storage');
    }
  },
};

