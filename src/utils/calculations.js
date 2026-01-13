/**
 * Calculation utilities for salary, profit, and financial operations
 * Includes validation and error handling
 */

import { getCurrentMonth } from './dateHelpers.js';

/**
 * Calculates monthly salary for a worker
 * @param {Object} worker - Worker object
 * @param {string} month - Month in YYYY-MM format
 * @param {Array} attendance - Array of attendance records
 * @param {Array} advances - Array of advance records
 * @returns {Object} - Salary calculation result
 */
export const calculateMonthlySalary = (worker, month, attendance = [], advances = []) => {
  try {
    if (!worker || !worker.id) {
      throw new Error('Invalid worker data');
    }

    if (!month || typeof month !== 'string') {
      month = getCurrentMonth();
    }

    const monthlyWage = worker.monthlyWage || 0;
    
    // Count attendance days for the month (for display purposes)
    const monthAttendance = attendance.filter(
      (record) =>
        record.workerId === worker.id &&
        record.date.startsWith(month) &&
        record.status === 'present'
    );

    // Count half-days (count as 0.5)
    const halfDays = attendance.filter(
      (record) =>
        record.workerId === worker.id &&
        record.date.startsWith(month) &&
        record.status === 'halfday'
    ).length;

    const fullDays = monthAttendance.length;
    const daysWorked = fullDays + halfDays * 0.5;

    // Gross salary is the monthly wage (fixed amount)
    const grossSalary = monthlyWage;

    // Get advances for the month (pending and deducted)
    const monthAdvances = advances.filter(
      (advance) =>
        advance.workerId === worker.id &&
        (advance.status === 'pending' || advance.deductedFrom === month)
    );

    // Sum of advances to deduct
    const totalAdvances = monthAdvances.reduce((sum, advance) => {
      if (advance.status === 'deducted' && advance.deductedFrom === month) {
        return sum + (advance.amount || 0);
      } else if (advance.status === 'pending') {
        return sum + (advance.amount || 0);
      }
      return sum;
    }, 0);

    // Calculate net salary
    const netSalary = Math.max(0, grossSalary - totalAdvances);

    return {
      workerId: worker.id,
      workerName: worker.name,
      month,
      daysWorked: Math.round(daysWorked * 10) / 10, // Round to 1 decimal
      fullDays,
      halfDays,
      monthlyWage,
      grossSalary: Math.round(grossSalary),
      advances: Math.round(totalAdvances),
      netSalary: Math.round(netSalary),
      advanceDetails: monthAdvances,
    };
  } catch (error) {
    console.error('Error calculating monthly salary:', error);
    return {
      workerId: worker?.id || '',
      workerName: worker?.name || '',
      month: month || getCurrentMonth(),
      daysWorked: 0,
      fullDays: 0,
      halfDays: 0,
      monthlyWage: 0,
      grossSalary: 0,
      advances: 0,
      netSalary: 0,
      advanceDetails: [],
      error: error.message,
    };
  }
};

/**
 * Calculates monthly profit for a company
 * @param {string} companyId - Company ID
 * @param {string} month - Month in YYYY-MM format
 * @param {Object} company - Company object
 * @param {Array} workers - Array of workers
 * @param {Array} attendance - Array of attendance records
 * @param {Array} advances - Array of advance records
 * @param {Array} expenses - Array of expense records
 * @param {Array} loans - Array of loan records
 * @returns {Object} - Profit calculation result
 */
export const calculateMonthlyProfit = (
  companyId,
  month,
  company,
  workers = [],
  attendance = [],
  advances = [],
  expenses = [],
  loans = []
) => {
  try {
    if (!companyId || !company) {
      throw new Error('Invalid company data');
    }

    if (!month || typeof month !== 'string') {
      month = getCurrentMonth();
    }

    const budget = company.monthlyBudget || 0;

    // Get company workers
    const companyWorkers = workers.filter((w) => w.companyId === companyId && w.status === 'active');

    // Calculate total wages
    let totalWages = 0;
    companyWorkers.forEach((worker) => {
      const salary = calculateMonthlySalary(worker, month, attendance, advances);
      totalWages += salary.grossSalary;
    });

    // Calculate Munshi salary (if any Munshi workers)
    const munshiWorkers = companyWorkers.filter((w) => w.role === 'Munshi');
    const munshiSalary = munshiWorkers.reduce((sum, worker) => {
      const salary = calculateMonthlySalary(worker, month, attendance, advances);
      return sum + salary.grossSalary;
    }, 0);

    // Calculate labour wages (non-Munshi)
    const labourWages = totalWages - munshiSalary;

    // Calculate total advances given (not yet deducted)
    const totalAdvances = advances
      .filter(
        (advance) =>
          advance.companyId === companyId &&
          advance.status === 'pending'
      )
      .reduce((sum, advance) => sum + (advance.amount || 0), 0);

    // Calculate grocery expenses
    const groceryExpenses = expenses
      .filter(
        (expense) =>
          expense.companyId === companyId &&
          expense.date.startsWith(month) &&
          expense.category === 'grocery'
      )
      .reduce((sum, expense) => sum + (expense.amount || 0), 0);

    // Calculate loan EMI for the month
    const loanEMI = loans
      .filter(
        (loan) =>
          loan.companyId === companyId &&
          loan.status === 'active'
      )
      .reduce((sum, loan) => sum + (loan.emiAmount || 0), 0);

    // Calculate miscellaneous expenses
    const miscExpenses = expenses
      .filter(
        (expense) =>
          expense.companyId === companyId &&
          expense.date.startsWith(month) &&
          expense.category === 'misc'
      )
      .reduce((sum, expense) => sum + (expense.amount || 0), 0);

    // Calculate transport expenses
    const transportExpenses = expenses
      .filter(
        (expense) =>
          expense.companyId === companyId &&
          expense.date.startsWith(month) &&
          expense.category === 'transport'
      )
      .reduce((sum, expense) => sum + (expense.amount || 0), 0);

    // Total expenses
    const totalExpenses =
      totalWages +
      totalAdvances +
      groceryExpenses +
      loanEMI +
      miscExpenses +
      transportExpenses;

    // Calculate profit (Father's earnings)
    const profit = budget - totalExpenses;

    // Calculate profit margin
    const profitMargin = budget > 0 ? (profit / budget) * 100 : 0;

    return {
      companyId,
      companyName: company.name,
      month,
      budget: Math.round(budget),
      expenses: {
        wages: Math.round(totalWages),
        munshiSalary: Math.round(munshiSalary),
        labourWages: Math.round(labourWages),
        advances: Math.round(totalAdvances),
        grocery: Math.round(groceryExpenses),
        loanEMI: Math.round(loanEMI),
        misc: Math.round(miscExpenses),
        transport: Math.round(transportExpenses),
      },
      totalExpenses: Math.round(totalExpenses),
      profit: Math.round(profit),
      profitMargin: Math.round(profitMargin * 100) / 100, // Round to 2 decimals
    };
  } catch (error) {
    console.error('Error calculating monthly profit:', error);
    return {
      companyId: companyId || '',
      companyName: company?.name || '',
      month: month || getCurrentMonth(),
      budget: 0,
      expenses: {
        wages: 0,
        munshiSalary: 0,
        labourWages: 0,
        advances: 0,
        grocery: 0,
        loanEMI: 0,
        misc: 0,
        transport: 0,
      },
      totalExpenses: 0,
      profit: 0,
      profitMargin: 0,
      error: error.message,
    };
  }
};

/**
 * Formats currency amount for display
 * @param {number} amount - Amount to format
 * @param {string} currency - Currency code (default: INR)
 * @returns {string} - Formatted currency string
 */
export const formatCurrency = (amount, currency = 'INR') => {
  try {
    if (typeof amount !== 'number' || isNaN(amount)) {
      return '₹0';
    }

    // Indian number format
    if (currency === 'INR') {
      return `₹${amount.toLocaleString('en-IN')}`;
    }

    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
    }).format(amount);
  } catch (error) {
    console.error('Error formatting currency:', error);
    return '₹0';
  }
};

/**
 * Calculates total advances for a worker
 * @param {string} workerId - Worker ID
 * @param {Array} advances - Array of advance records
 * @param {string} status - Filter by status (optional)
 * @returns {number} - Total advances
 */
export const getTotalAdvances = (workerId, advances = [], status = null) => {
  try {
    let filtered = advances.filter((advance) => advance.workerId === workerId);

    if (status) {
      filtered = filtered.filter((advance) => advance.status === status);
    }

    return filtered.reduce((sum, advance) => sum + (advance.amount || 0), 0);
  } catch (error) {
    console.error('Error calculating total advances:', error);
    return 0;
  }
};

/**
 * Calculates total advances for a company
 * @param {string} companyId - Company ID
 * @param {Array} advances - Array of advance records
 * @param {string} status - Filter by status (optional)
 * @returns {number} - Total advances
 */
export const getCompanyAdvances = (companyId, advances = [], status = null) => {
  try {
    let filtered = advances.filter((advance) => advance.companyId === companyId);

    if (status) {
      filtered = filtered.filter((advance) => advance.status === status);
    }

    return filtered.reduce((sum, advance) => sum + (advance.amount || 0), 0);
  } catch (error) {
    console.error('Error calculating company advances:', error);
    return 0;
  }
};

/**
 * Calculates attendance count for a worker in a month
 * @param {string} workerId - Worker ID
 * @param {string} month - Month in YYYY-MM format
 * @param {Array} attendance - Array of attendance records
 * @returns {Object} - Attendance statistics
 */
export const getAttendanceStats = (workerId, month, attendance = []) => {
  try {
    const monthAttendance = attendance.filter(
      (record) => record.workerId === workerId && record.date.startsWith(month)
    );

    const present = monthAttendance.filter((r) => r.status === 'present').length;
    const absent = monthAttendance.filter((r) => r.status === 'absent').length;
    const halfDay = monthAttendance.filter((r) => r.status === 'halfday').length;
    const weekOff = monthAttendance.filter((r) => r.status === 'weekoff').length;

    return {
      present,
      absent,
      halfDay,
      weekOff,
      total: monthAttendance.length,
      daysWorked: present + halfDay * 0.5,
    };
  } catch (error) {
    console.error('Error calculating attendance stats:', error);
    return {
      present: 0,
      absent: 0,
      halfDay: 0,
      weekOff: 0,
      total: 0,
      daysWorked: 0,
    };
  }
};

