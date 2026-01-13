/**
 * Date utility functions for formatting and manipulation
 * Handles date operations with proper error handling
 */

/**
 * Formats a date to YYYY-MM-DD format
 * @param {Date|string} date - Date to format
 * @returns {string} - Formatted date string
 */
export const formatDate = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    
    if (isNaN(d.getTime())) {
      throw new Error('Invalid date');
    }

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return `${year}-${month}-${day}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return formatDate(new Date()); // Return today's date as fallback
  }
};

/**
 * Formats a date to DD-MM-YYYY format (Indian format)
 * @param {Date|string} date - Date to format
 * @returns {string} - Formatted date string
 */
export const formatDateIndian = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    
    if (isNaN(d.getTime())) {
      throw new Error('Invalid date');
    }

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    
    return `${day}-${month}-${year}`;
  } catch (error) {
    console.error('Error formatting date:', error);
    return formatDateIndian(new Date());
  }
};

/**
 * Formats a date to YYYY-MM format (for month selection)
 * @param {Date|string} date - Date to format
 * @returns {string} - Formatted month string
 */
export const formatMonth = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    
    if (isNaN(d.getTime())) {
      throw new Error('Invalid date');
    }

    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    
    return `${year}-${month}`;
  } catch (error) {
    console.error('Error formatting month:', error);
    return formatMonth(new Date());
  }
};

/**
 * Gets the current date in YYYY-MM-DD format
 * @returns {string} - Current date
 */
export const getToday = () => {
  return formatDate(new Date());
};

/**
 * Gets the current month in YYYY-MM format
 * @returns {string} - Current month
 */
export const getCurrentMonth = () => {
  return formatMonth(new Date());
};

/**
 * Gets the first day of a month
 * @param {string} month - Month in YYYY-MM format
 * @returns {Date} - First day of the month
 */
export const getMonthStart = (month) => {
  try {
    const [year, monthNum] = month.split('-').map(Number);
    return new Date(year, monthNum - 1, 1);
  } catch (error) {
    console.error('Error getting month start:', error);
    return new Date();
  }
};

/**
 * Gets the last day of a month
 * @param {string} month - Month in YYYY-MM format
 * @returns {Date} - Last day of the month
 */
export const getMonthEnd = (month) => {
  try {
    const [year, monthNum] = month.split('-').map(Number);
    return new Date(year, monthNum, 0);
  } catch (error) {
    console.error('Error getting month end:', error);
    return new Date();
  }
};

/**
 * Gets all dates in a month
 * @param {string} month - Month in YYYY-MM format
 * @returns {Array<Date>} - Array of dates in the month
 */
export const getDatesInMonth = (month) => {
  try {
    const start = getMonthStart(month);
    const end = getMonthEnd(month);
    const dates = [];
    
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
      dates.push(new Date(d));
    }
    
    return dates;
  } catch (error) {
    console.error('Error getting dates in month:', error);
    return [];
  }
};

/**
 * Gets the number of days in a month
 * @param {string} month - Month in YYYY-MM format
 * @returns {number} - Number of days
 */
export const getDaysInMonth = (month) => {
  try {
    return getMonthEnd(month).getDate();
  } catch (error) {
    console.error('Error getting days in month:', error);
    return 30; // Default fallback
  }
};

/**
 * Formats date and time for display
 * @param {Date|string} date - Date to format
 * @returns {string} - Formatted date and time string
 */
export const formatDateTime = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    
    if (isNaN(d.getTime())) {
      throw new Error('Invalid date');
    }

    const dateStr = formatDateIndian(d);
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    
    return `${dateStr} ${hours}:${minutes}`;
  } catch (error) {
    console.error('Error formatting date time:', error);
    return formatDateTime(new Date());
  }
};

/**
 * Gets a readable month name
 * @param {string} month - Month in YYYY-MM format
 * @returns {string} - Month name (e.g., "January 2024")
 */
export const getMonthName = (month) => {
  try {
    const [year, monthNum] = month.split('-').map(Number);
    const date = new Date(year, monthNum - 1, 1);
    
    const monthNames = [
      'January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'
    ];
    
    return `${monthNames[monthNum - 1]} ${year}`;
  } catch (error) {
    console.error('Error getting month name:', error);
    return getMonthName(getCurrentMonth());
  }
};

/**
 * Checks if a date is today
 * @param {Date|string} date - Date to check
 * @returns {boolean} - True if date is today
 */
export const isToday = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    const today = new Date();
    
    return (
      d.getDate() === today.getDate() &&
      d.getMonth() === today.getMonth() &&
      d.getFullYear() === today.getFullYear()
    );
  } catch (error) {
    console.error('Error checking if today:', error);
    return false;
  }
};

/**
 * Gets the previous month
 * @param {string} month - Month in YYYY-MM format
 * @returns {string} - Previous month in YYYY-MM format
 */
export const getPreviousMonth = (month) => {
  try {
    const [year, monthNum] = month.split('-').map(Number);
    const date = new Date(year, monthNum - 2, 1);
    return formatMonth(date);
  } catch (error) {
    console.error('Error getting previous month:', error);
    return getCurrentMonth();
  }
};

/**
 * Gets the next month
 * @param {string} month - Month in YYYY-MM format
 * @returns {string} - Next month in YYYY-MM format
 */
export const getNextMonth = (month) => {
  try {
    const [year, monthNum] = month.split('-').map(Number);
    const date = new Date(year, monthNum, 1);
    return formatMonth(date);
  } catch (error) {
    console.error('Error getting next month:', error);
    return getCurrentMonth();
  }
};

/**
 * Validates if a string is a valid date
 * @param {string} dateString - Date string to validate
 * @returns {boolean} - True if valid
 */
export const isValidDate = (dateString) => {
  try {
    const date = new Date(dateString);
    return !isNaN(date.getTime());
  } catch (error) {
    return false;
  }
};

/**
 * Gets day name from date
 * @param {Date|string} date - Date to get day name from
 * @returns {string} - Day name (Sun, Mon, etc.)
 */
export const getDayName = (date) => {
  try {
    const d = date instanceof Date ? date : new Date(date);
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    return days[d.getDay()];
  } catch (error) {
    console.error('Error getting day name:', error);
    return '';
  }
};

