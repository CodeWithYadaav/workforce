/**
 * Validation Utilities
 * Comprehensive data validation functions
 */

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  if (!email) return { valid: false, message: 'Email is required' };
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, message: 'Please enter a valid email address' };
  }
  return { valid: true };
};

/**
 * Validate phone number (Indian format)
 */
export const validatePhone = (phone) => {
  if (!phone) return { valid: false, message: 'Phone number is required' };
  const phoneRegex = /^[6-9]\d{9}$/;
  const cleaned = phone.replace(/\D/g, '');
  if (cleaned.length !== 10 || !phoneRegex.test(cleaned)) {
    return {
      valid: false,
      message: 'Please enter a valid 10-digit phone number',
    };
  }
  return { valid: true, cleaned };
};

/**
 * Validate required field
 */
export const validateRequired = (value, fieldName = 'Field') => {
  if (!value || (typeof value === 'string' && !value.trim())) {
    return { valid: false, message: `${fieldName} is required` };
  }
  return { valid: true };
};

/**
 * Validate number range
 */
export const validateNumberRange = (value, min, max, fieldName = 'Value') => {
  const num = Number(value);
  if (isNaN(num)) {
    return { valid: false, message: `${fieldName} must be a number` };
  }
  if (min !== undefined && num < min) {
    return {
      valid: false,
      message: `${fieldName} must be at least ${min}`,
    };
  }
  if (max !== undefined && num > max) {
    return {
      valid: false,
      message: `${fieldName} must be at most ${max}`,
    };
  }
  return { valid: true };
};

/**
 * Validate positive number
 */
export const validatePositiveNumber = (value, fieldName = 'Amount') => {
  const num = Number(value);
  if (isNaN(num) || num <= 0) {
    return {
      valid: false,
      message: `${fieldName} must be greater than 0`,
    };
  }
  return { valid: true };
};

/**
 * Validate date
 */
export const validateDate = (date, fieldName = 'Date') => {
  if (!date) {
    return { valid: false, message: `${fieldName} is required` };
  }
  const dateObj = new Date(date);
  if (isNaN(dateObj.getTime())) {
    return { valid: false, message: `Please enter a valid ${fieldName.toLowerCase()}` };
  }
  return { valid: true };
};

/**
 * Validate date range
 */
export const validateDateRange = (startDate, endDate) => {
  if (!startDate || !endDate) {
    return { valid: true }; // Let individual date validation handle this
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (start > end) {
    return {
      valid: false,
      message: 'Start date must be before end date',
    };
  }
  return { valid: true };
};

/**
 * Validate IFSC code (Indian format)
 */
export const validateIFSC = (ifsc) => {
  if (!ifsc) return { valid: true }; // Optional field
  const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
  const upperIfsc = ifsc.toUpperCase();
  if (!ifscRegex.test(upperIfsc)) {
    return {
      valid: false,
      message: 'Please enter a valid IFSC code (e.g., ABCD0123456)',
    };
  }
  return { valid: true, cleaned: upperIfsc };
};

/**
 * Validate account number
 */
export const validateAccountNumber = (accountNumber) => {
  if (!accountNumber) return { valid: true }; // Optional field
  const cleaned = accountNumber.replace(/\D/g, '');
  if (cleaned.length < 9 || cleaned.length > 18) {
    return {
      valid: false,
      message: 'Account number must be between 9 and 18 digits',
    };
  }
  return { valid: true, cleaned };
};

/**
 * Validate UPI ID
 */
export const validateUPI = (upi) => {
  if (!upi) return { valid: true }; // Optional field
  const upiRegex = /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/;
  if (!upiRegex.test(upi)) {
    return {
      valid: false,
      message: 'Please enter a valid UPI ID (e.g., name@paytm)',
    };
  }
  return { valid: true };
};

/**
 * Validate text length
 */
export const validateTextLength = (text, minLength, maxLength, fieldName = 'Text') => {
  if (!text) {
    if (minLength > 0) {
      return { valid: false, message: `${fieldName} is required` };
    }
    return { valid: true };
  }
  const length = text.trim().length;
  if (minLength && length < minLength) {
    return {
      valid: false,
      message: `${fieldName} must be at least ${minLength} characters`,
    };
  }
  if (maxLength && length > maxLength) {
    return {
      valid: false,
      message: `${fieldName} must be at most ${maxLength} characters`,
    };
  }
  return { valid: true };
};

/**
 * Sanitize input - remove potentially dangerous characters
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input;
  return input
    .trim()
    .replace(/[<>]/g, '') // Remove HTML brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, ''); // Remove event handlers
};

/**
 * Validate company data
 */
export const validateCompanyData = (data) => {
  const errors = {};

  const nameValidation = validateRequired(data.name, 'Company name');
  if (!nameValidation.valid) errors.name = nameValidation.message;

  const contractHolderValidation = validateRequired(
    data.contractHolder,
    'Contract holder name'
  );
  if (!contractHolderValidation.valid) {
    errors.contractHolder = contractHolderValidation.message;
  }

  const budgetValidation = validatePositiveNumber(
    data.monthlyBudget,
    'Monthly budget'
  );
  if (!budgetValidation.valid) {
    errors.monthlyBudget = budgetValidation.message;
  }

  const workersValidation = validateNumberRange(
    data.numberOfWorkers,
    0,
    1000,
    'Number of workers'
  );
  if (!workersValidation.valid) {
    errors.numberOfWorkers = workersValidation.message;
  }

  const dateValidation = validateDate(data.startMonth, 'Start month');
  if (!dateValidation.valid) {
    errors.startMonth = dateValidation.message;
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

/**
 * Validate worker data
 */
export const validateWorkerData = (data) => {
  const errors = {};

  const nameValidation = validateRequired(data.name, 'Worker name');
  if (!nameValidation.valid) errors.name = nameValidation.message;

  if (data.phoneNumber) {
    const phoneValidation = validatePhone(data.phoneNumber);
    if (!phoneValidation.valid) {
      errors.phoneNumber = phoneValidation.message;
    }
  }

  const companyValidation = validateRequired(data.companyId, 'Company');
  if (!companyValidation.valid) errors.companyId = companyValidation.message;

  const wageValidation = validatePositiveNumber(data.monthlyWage, 'Monthly wage');
  if (!wageValidation.valid) {
    errors.monthlyWage = wageValidation.message;
  }

  const dateValidation = validateDate(data.joinDate, 'Join date');
  if (!dateValidation.valid) {
    errors.joinDate = dateValidation.message;
  }

  if (data.bankDetails?.ifscCode) {
    const ifscValidation = validateIFSC(data.bankDetails.ifscCode);
    if (!ifscValidation.valid) {
      errors['bankDetails.ifscCode'] = ifscValidation.message;
    }
  }

  if (data.upiId) {
    const upiValidation = validateUPI(data.upiId);
    if (!upiValidation.valid) {
      errors.upiId = upiValidation.message;
    }
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
};

