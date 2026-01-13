/**
 * LocalStorage utility with data validation and error handling
 * Provides safe access to localStorage with fallback handling
 */

const STORAGE_KEY = 'workforce_pro_data';

/**
 * Default data structure for the application
 */
const DEFAULT_DATA = {
  auth: {
    isLoggedIn: false,
    username: '',
    fatherName: '',
    loginTime: null,
  },
  companies: [],
  workers: [],
  attendance: [],
  advances: [],
  expenses: [],
  loans: [],
  settings: {
    defaultDailyWage: 500,
    workingDaysPerMonth: 30,
    currency: 'INR',
    dateFormat: 'DD-MM-YYYY',
  },
};

/**
 * Validates the data structure
 * @param {Object} data - Data to validate
 * @returns {boolean} - True if valid, false otherwise
 */
const validateDataStructure = (data) => {
  if (!data || typeof data !== 'object') {
    return false;
  }

  const requiredKeys = [
    'auth',
    'companies',
    'workers',
    'attendance',
    'advances',
    'expenses',
    'loans',
    'settings',
  ];

  return requiredKeys.every((key) => key in data);
};

/**
 * Gets data from localStorage with validation
 * @returns {Object} - Application data
 */
export const getStorageData = () => {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    
    if (!stored) {
      // Initialize with default data if nothing exists
      setStorageData(DEFAULT_DATA);
      return DEFAULT_DATA;
    }

    const parsed = JSON.parse(stored);
    
    // Validate structure
    if (!validateDataStructure(parsed)) {
      console.warn('Invalid data structure detected. Resetting to defaults.');
      setStorageData(DEFAULT_DATA);
      return DEFAULT_DATA;
    }

    // Ensure all required keys exist
    const data = { ...DEFAULT_DATA, ...parsed };
    
    // Ensure arrays are arrays
    data.companies = Array.isArray(data.companies) ? data.companies : [];
    data.workers = Array.isArray(data.workers) ? data.workers : [];
    data.attendance = Array.isArray(data.attendance) ? data.attendance : [];
    data.advances = Array.isArray(data.advances) ? data.advances : [];
    data.expenses = Array.isArray(data.expenses) ? data.expenses : [];
    data.loans = Array.isArray(data.loans) ? data.loans : [];

    return data;
  } catch (error) {
    console.error('Error reading from localStorage:', error);
    // Return default data on error
    return DEFAULT_DATA;
  }
};

/**
 * Saves data to localStorage with error handling
 * @param {Object} data - Data to save
 * @returns {boolean} - True if successful, false otherwise
 */
export const setStorageData = (data) => {
  try {
    if (!validateDataStructure(data)) {
      throw new Error('Invalid data structure');
    }

    const serialized = JSON.stringify(data);
    localStorage.setItem(STORAGE_KEY, serialized);
    return true;
  } catch (error) {
    console.error('Error saving to localStorage:', error);
    return false;
  }
};

/**
 * Updates a specific section of the data
 * @param {string} key - Key to update (e.g., 'companies', 'workers')
 * @param {*} value - New value for the key
 * @returns {boolean} - True if successful, false otherwise
 */
export const updateStorageSection = (key, value) => {
  try {
    const data = getStorageData();
    
    if (!(key in data)) {
      throw new Error(`Invalid key: ${key}`);
    }

    data[key] = value;
    return setStorageData(data);
  } catch (error) {
    console.error(`Error updating ${key}:`, error);
    return false;
  }
};

/**
 * Adds an item to an array section
 * @param {string} section - Section name (e.g., 'companies', 'workers')
 * @param {Object} item - Item to add
 * @returns {boolean} - True if successful, false otherwise
 */
export const addStorageItem = (section, item) => {
  try {
    const data = getStorageData();
    
    if (!Array.isArray(data[section])) {
      throw new Error(`${section} is not an array`);
    }

    // Generate unique ID if not provided
    if (!item.id) {
      item.id = `${section}_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    }

    // Add timestamp if not provided
    if (!item.createdAt) {
      item.createdAt = new Date().toISOString();
    }

    data[section].push(item);
    return setStorageData(data);
  } catch (error) {
    console.error(`Error adding item to ${section}:`, error);
    return false;
  }
};

/**
 * Updates an item in an array section
 * @param {string} section - Section name
 * @param {string} id - Item ID
 * @param {Object} updates - Updates to apply
 * @returns {boolean} - True if successful, false otherwise
 */
export const updateStorageItem = (section, id, updates) => {
  try {
    const data = getStorageData();
    
    if (!Array.isArray(data[section])) {
      throw new Error(`${section} is not an array`);
    }

    const index = data[section].findIndex((item) => item.id === id);
    
    if (index === -1) {
      throw new Error(`Item with id ${id} not found in ${section}`);
    }

    // Add updated timestamp
    data[section][index] = {
      ...data[section][index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    return setStorageData(data);
  } catch (error) {
    console.error(`Error updating item in ${section}:`, error);
    return false;
  }
};

/**
 * Deletes an item from an array section
 * @param {string} section - Section name
 * @param {string} id - Item ID
 * @returns {boolean} - True if successful, false otherwise
 */
export const deleteStorageItem = (section, id) => {
  try {
    const data = getStorageData();
    
    if (!Array.isArray(data[section])) {
      throw new Error(`${section} is not an array`);
    }

    data[section] = data[section].filter((item) => item.id !== id);
    return setStorageData(data);
  } catch (error) {
    console.error(`Error deleting item from ${section}:`, error);
    return false;
  }
};

/**
 * Clears all storage data
 * @returns {boolean} - True if successful, false otherwise
 */
export const clearStorage = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    return true;
  } catch (error) {
    console.error('Error clearing storage:', error);
    return false;
  }
};

/**
 * Exports all data as JSON (for backup)
 * @returns {string} - JSON string of all data
 */
export const exportData = () => {
  try {
    const data = getStorageData();
    return JSON.stringify(data, null, 2);
  } catch (error) {
    console.error('Error exporting data:', error);
    return null;
  }
};

/**
 * Imports data from JSON (for restore)
 * @param {string} jsonString - JSON string to import
 * @returns {boolean} - True if successful, false otherwise
 */
export const importData = (jsonString) => {
  try {
    const parsed = JSON.parse(jsonString);
    
    if (!validateDataStructure(parsed)) {
      throw new Error('Invalid data structure');
    }

    return setStorageData(parsed);
  } catch (error) {
    console.error('Error importing data:', error);
    return false;
  }
};

