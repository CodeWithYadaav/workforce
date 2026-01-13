/**
 * API Service Layer
 * Handles all HTTP requests to the backend API
 */

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000';

/**
 * Get authentication token from localStorage
 */
const getAuthToken = () => {
  return localStorage.getItem('authToken');
};

/**
 * Set authentication token in localStorage
 */
const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('authToken', token);
  } else {
    localStorage.removeItem('authToken');
  }
};

/**
 * Make API request with authentication
 */
const apiRequest = async (endpoint, options = {}) => {
  const token = getAuthToken();
  const url = `${API_BASE_URL}${endpoint}`;

  const config = {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);

    // Handle unauthorized - clear token and redirect to login (only if not already on login/signup page)
    if (response.status === 401) {
      setAuthToken(null);
      const currentPath = window.location.pathname;
      // Only redirect if we're not already on login or signup page
      if (currentPath !== '/login' && currentPath !== '/signup') {
        window.location.href = '/login';
      }
      throw new Error('Unauthorized');
    }

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    // Check if response has content before parsing JSON
    const contentType = response.headers.get('content-type');
    const text = await response.text();
    
    // If response is empty or not JSON, return empty object or parsed JSON
    if (!text || text.trim() === '') {
      return {};
    }
    
    if (contentType && contentType.includes('application/json')) {
      return JSON.parse(text);
    }
    
    return {};
  } catch (error) {
    // Don't log errors for 401 on login/signup pages as they're expected
    const currentPath = window.location.pathname;
    if (error.message !== 'Unauthorized' || (currentPath !== '/login' && currentPath !== '/signup')) {
      console.error('API request error:', error);
    }
    throw error;
  }
};

// ==================== AUTH API ====================

export const authAPI = {
  /**
   * Sign up a new user
   */
  signUp: async (username, email, password, fatherName, mobileNumber) => {
    const response = await apiRequest('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ username, email, password, fatherName, mobileNumber }),
    });
    // Note: Signup doesn't return token, user needs to sign in
    return response;
  },

  /**
   * Sign in user
   */
  signIn: async (username, password) => {
    const response = await apiRequest('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ username, password }),
    });
    if (response.accessToken) {
      setAuthToken(response.accessToken);
    }
    return response;
  },

  /**
   * Get current user info
   */
  getCurrentUser: async () => {
    return await apiRequest('/auth/profile');
  },

  /**
   * Sign out
   */
  signOut: () => {
    setAuthToken(null);
  },
};

// ==================== COMPANIES API ====================

export const companiesAPI = {
  getAll: async () => {
    return await apiRequest('/companies');
  },

  getById: async (id) => {
    return await apiRequest(`/companies/${id}`);
  },

  create: async (data) => {
    return await apiRequest('/companies', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id, data) => {
    return await apiRequest(`/companies/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/companies/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== WORKERS API ====================

export const workersAPI = {
  getAll: async (companyId = null) => {
    const query = companyId ? `?companyId=${companyId}` : '';
    return await apiRequest(`/workers${query}`);
  },

  getById: async (id) => {
    return await apiRequest(`/workers/${id}`);
  },

  create: async (data) => {
    return await apiRequest('/workers', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id, data) => {
    return await apiRequest(`/workers/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/workers/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== ATTENDANCE API ====================

export const attendanceAPI = {
  getAll: async (workerId = null, companyId = null, month = null) => {
    const params = new URLSearchParams();
    if (workerId) params.append('workerId', workerId);
    if (companyId) params.append('companyId', companyId);
    if (month) params.append('month', month);
    const query = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/attendance${query}`);
  },

  getById: async (id) => {
    return await apiRequest(`/attendance/${id}`);
  },

  mark: async (data) => {
    return await apiRequest('/attendance', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/attendance/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== ADVANCES API ====================

export const advancesAPI = {
  getAll: async (workerId = null, companyId = null) => {
    const params = new URLSearchParams();
    if (workerId) params.append('workerId', workerId);
    if (companyId) params.append('companyId', companyId);
    const query = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/advances${query}`);
  },

  getById: async (id) => {
    return await apiRequest(`/advances/${id}`);
  },

  create: async (data) => {
    return await apiRequest('/advances', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id, data) => {
    return await apiRequest(`/advances/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/advances/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== EXPENSES API ====================

export const expensesAPI = {
  getAll: async (companyId = null, month = null) => {
    const params = new URLSearchParams();
    if (companyId) params.append('companyId', companyId);
    if (month) params.append('month', month);
    const query = params.toString() ? `?${params.toString()}` : '';
    return await apiRequest(`/expenses${query}`);
  },

  getById: async (id) => {
    return await apiRequest(`/expenses/${id}`);
  },

  create: async (data) => {
    return await apiRequest('/expenses', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/expenses/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== LOANS API ====================

export const loansAPI = {
  getAll: async (companyId = null) => {
    const query = companyId ? `?companyId=${companyId}` : '';
    return await apiRequest(`/loans${query}`);
  },

  getById: async (id) => {
    return await apiRequest(`/loans/${id}`);
  },

  create: async (data) => {
    return await apiRequest('/loans', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  },

  update: async (id, data) => {
    return await apiRequest(`/loans/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },

  delete: async (id) => {
    return await apiRequest(`/loans/${id}`, {
      method: 'DELETE',
    });
  },
};

// ==================== SETTINGS API ====================

export const settingsAPI = {
  get: async () => {
    return await apiRequest('/settings');
  },

  update: async (data) => {
    return await apiRequest('/settings', {
      method: 'PATCH',
      body: JSON.stringify(data),
    });
  },
};

