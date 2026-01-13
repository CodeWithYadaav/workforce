import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { authAPI } from '../utils/api.js';

const AuthContext = createContext(null);

/**
 * AuthContext Provider
 * Manages authentication state and session management
 * Now uses API calls instead of localStorage
 */
export const AuthProvider = ({ children }) => {
  const [authState, setAuthState] = useState({
    isLoggedIn: false,
    username: '',
    fatherName: '',
    mobileNumber: '',
    loginTime: null,
    isLoading: true,
  });

  /**
   * Load authentication state from token
   */
  const loadAuthState = useCallback(async () => {
    try {
      const token = localStorage.getItem('authToken');
      if (!token) {
        setAuthState({
          isLoggedIn: false,
          username: '',
          fatherName: '',
          mobileNumber: '',
          loginTime: null,
          isLoading: false,
        });
        return;
      }

      // Get user profile from API
      const user = await authAPI.getCurrentUser();
      setAuthState({
        isLoggedIn: true,
        username: user.username || '',
        fatherName: user.fatherName || '',
        mobileNumber: user.mobileNumber || '',
        loginTime: localStorage.getItem('loginTime') || new Date().toISOString(),
        isLoading: false,
      });
    } catch (error) {
      // Silently handle unauthorized errors (expected when no valid token)
      // Only log other errors
      if (error.message !== 'Unauthorized') {
        console.error('Error loading auth state:', error);
      }
      // Token might be invalid, clear it
      localStorage.removeItem('authToken');
      localStorage.removeItem('loginTime');
      setAuthState({
        isLoggedIn: false,
        username: '',
        fatherName: '',
        mobileNumber: '',
        loginTime: null,
        isLoading: false,
      });
    }
  }, []);

  /**
   * Initialize auth state on mount
   */
  useEffect(() => {
    loadAuthState();
  }, [loadAuthState]);

  /**
   * Login function with API
   */
  const login = useCallback(async (username, password, fatherName = '') => {
    try {
      // Validate inputs
      if (!username || username.trim() === '') {
        return {
          success: false,
          message: 'Username is required',
        };
      }

      if (!password || password.trim() === '') {
        return {
          success: false,
          message: 'Password is required',
        };
      }

      // Call API
      const response = await authAPI.signIn(username, password);
      
      if (response.accessToken && response.user) {
        localStorage.setItem('loginTime', new Date().toISOString());
        
        setAuthState({
          isLoggedIn: true,
          username: response.user.username || username.trim(),
          fatherName: response.user.fatherName || '',
          mobileNumber: response.user.mobileNumber || '',
          loginTime: new Date().toISOString(),
          isLoading: false,
        });

        return {
          success: true,
          message: 'Login successful',
        };
      }

      return {
        success: false,
        message: 'Login failed',
      };
    } catch (error) {
      console.error('Login error:', error);
      return {
        success: false,
        message: error.message || 'Invalid username or password',
      };
    }
  }, []);

  /**
   * Logout function
   */
  const logout = useCallback(() => {
    try {
      authAPI.signOut();
      localStorage.removeItem('loginTime');
      
      setAuthState({
        isLoggedIn: false,
        username: '',
        fatherName: '',
        mobileNumber: '',
        loginTime: null,
        isLoading: false,
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  }, []);

  /**
   * Update father's name
   */
  const updateFatherName = useCallback(async (fatherName) => {
    try {
      if (!fatherName || fatherName.trim() === '') {
        return {
          success: false,
          message: 'Father\'s name cannot be empty',
        };
      }

      // Note: This would require a backend endpoint to update user profile
      // For now, just update local state
      setAuthState((prev) => ({
        ...prev,
        fatherName: fatherName.trim(),
      }));

      return {
        success: true,
        message: 'Father\'s name updated successfully',
      };
    } catch (error) {
      console.error('Error updating father\'s name:', error);
      return {
        success: false,
        message: 'Failed to update father\'s name',
      };
    }
  }, []);

  /**
   * Change password
   */
  const changePassword = useCallback(async (currentPassword, newPassword) => {
    try {
      // Validate new password
      if (!newPassword || newPassword.trim().length < 4) {
        return {
          success: false,
          message: 'New password must be at least 4 characters long',
        };
      }

      // Note: This would require a backend endpoint to change password
      // For now, return success (implementation needed)
      return {
        success: false,
        message: 'Password change not yet implemented',
      };
    } catch (error) {
      console.error('Error changing password:', error);
      return {
        success: false,
        message: 'Failed to change password',
      };
    }
  }, []);

  const value = {
    ...authState,
    login,
    logout,
    updateFatherName,
    changePassword,
    reloadAuth: loadAuthState,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

/**
 * Hook to use AuthContext
 */
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
