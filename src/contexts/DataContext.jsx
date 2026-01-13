import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  companiesAPI,
  workersAPI,
  attendanceAPI,
  advancesAPI,
  expensesAPI,
  loansAPI,
  settingsAPI,
} from '../utils/api.js';

const DataContext = createContext(null);

/**
 * DataContext Provider
 * Manages all application data (companies, workers, attendance, etc.)
 * Now uses API calls instead of localStorage
 */
export const DataProvider = ({ children }) => {
  const [data, setData] = useState({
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
  });

  const [isLoading, setIsLoading] = useState(true);

  /**
   * Load all data from API
   */
  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      const [companies, workers, advances, expenses, loans, settings] = await Promise.all([
        companiesAPI.getAll().catch(() => []),
        workersAPI.getAll().catch(() => []),
        advancesAPI.getAll().catch(() => []),
        expensesAPI.getAll().catch(() => []),
        loansAPI.getAll().catch(() => []),
        settingsAPI.get().catch(() => ({
          defaultDailyWage: 500,
          workingDaysPerMonth: 30,
          currency: 'INR',
          dateFormat: 'DD-MM-YYYY',
        })),
      ]);

      // Transform companies to parse decimal values from PostgreSQL
      const transformedCompanies = (companies || []).map((company) => ({
        ...company,
        monthlyBudget: company.monthlyBudget ? parseFloat(company.monthlyBudget) : 0,
      }));

      setData({
        companies: transformedCompanies,
        workers: workers || [],
        attendance: [], // Will be loaded on demand
        advances: advances || [],
        expenses: expenses || [],
        loans: loans || [],
        settings: settings || {
          defaultDailyWage: 500,
          workingDaysPerMonth: 30,
          currency: 'INR',
          dateFormat: 'DD-MM-YYYY',
        },
      });
    } catch (error) {
      console.error('Error loading data:', error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  /**
   * Initialize data on mount
   */
  useEffect(() => {
    loadData();
  }, [loadData]);

  // ==================== COMPANIES ====================

  /**
   * Add a new company
   */
  const addCompany = useCallback(async (companyData) => {
    try {
      // Validation
      if (!companyData.name || companyData.name.trim() === '') {
        return {
          success: false,
          message: 'Company name is required',
        };
      }

      if (!companyData.monthlyBudget || companyData.monthlyBudget <= 0) {
        return {
          success: false,
          message: 'Monthly budget must be greater than 0',
        };
      }

      const newCompany = await companiesAPI.create({
        ...companyData,
        name: companyData.name.trim(),
        status: companyData.status || 'active',
        numberOfWorkers: companyData.numberOfWorkers || 0,
      });

      // Transform the new company to parse decimal values
      const transformedCompany = {
        ...newCompany,
        monthlyBudget: newCompany.monthlyBudget ? parseFloat(newCompany.monthlyBudget) : 0,
      };

      await loadData();
      return {
        success: true,
        message: 'Company added successfully',
        company: transformedCompany,
      };
    } catch (error) {
      console.error('Error adding company:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while adding company',
      };
    }
  }, [loadData]);

  /**
   * Update a company
   */
  const updateCompany = useCallback(async (companyId, updates) => {
    try {
      if (!companyId) {
        return {
          success: false,
          message: 'Company ID is required',
        };
      }

      await companiesAPI.update(companyId, updates);
      await loadData();
      return {
        success: true,
        message: 'Company updated successfully',
      };
    } catch (error) {
      console.error('Error updating company:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating company',
      };
    }
  }, [loadData]);

  /**
   * Delete a company
   */
  const deleteCompany = useCallback(async (companyId) => {
    try {
      if (!companyId) {
        return {
          success: false,
          message: 'Company ID is required',
        };
      }

      // Check if company has workers
      const hasWorkers = data.workers.some((w) => w.companyId === companyId);
      if (hasWorkers) {
        return {
          success: false,
          message: 'Cannot delete company with existing workers. Please remove workers first.',
        };
      }

      await companiesAPI.delete(companyId);
      await loadData();
      return {
        success: true,
        message: 'Company deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting company:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while deleting company',
      };
    }
  }, [data.workers, loadData]);

  // ==================== WORKERS ====================

  /**
   * Add a new worker
   */
  const addWorker = useCallback(async (workerData) => {
    try {
      // Validation
      if (!workerData.name || workerData.name.trim() === '') {
        return {
          success: false,
          message: 'Worker name is required',
        };
      }

      if (!workerData.companyId) {
        return {
          success: false,
          message: 'Company is required',
        };
      }

      if (!workerData.monthlyWage || workerData.monthlyWage <= 0) {
        return {
          success: false,
          message: 'Monthly wage must be greater than 0',
        };
      }

      const newWorker = await workersAPI.create({
        ...workerData,
        name: workerData.name.trim(),
        status: workerData.status || 'active',
        monthlyWage: Number(workerData.monthlyWage),
        joinDate: workerData.joinDate || new Date().toISOString().split('T')[0],
        role: workerData.role || 'Labour',
      });

      await loadData();
      return {
        success: true,
        message: 'Worker added successfully',
        worker: newWorker,
      };
    } catch (error) {
      console.error('Error adding worker:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while adding worker',
      };
    }
  }, [loadData]);

  /**
   * Update a worker
   */
  const updateWorker = useCallback(async (workerId, updates) => {
    try {
      if (!workerId) {
        return {
          success: false,
          message: 'Worker ID is required',
        };
      }

      await workersAPI.update(workerId, updates);
      await loadData();
      return {
        success: true,
        message: 'Worker updated successfully',
      };
    } catch (error) {
      console.error('Error updating worker:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating worker',
      };
    }
  }, [loadData]);

  /**
   * Delete a worker
   */
  const deleteWorker = useCallback(async (workerId) => {
    try {
      if (!workerId) {
        return {
          success: false,
          message: 'Worker ID is required',
        };
      }

      await workersAPI.delete(workerId);
      await loadData();
      return {
        success: true,
        message: 'Worker deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting worker:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while deleting worker',
      };
    }
  }, [loadData]);

  // ==================== ATTENDANCE ====================

  /**
   * Mark attendance
   */
  const markAttendance = useCallback(async (attendanceData) => {
    try {
      // Validation
      if (!attendanceData.workerId) {
        return {
          success: false,
          message: 'Worker is required',
        };
      }

      if (!attendanceData.date) {
        return {
          success: false,
          message: 'Date is required',
        };
      }

      if (!attendanceData.status) {
        return {
          success: false,
          message: 'Attendance status is required',
        };
      }

      await attendanceAPI.mark({
        ...attendanceData,
        markedBy: 'admin',
      });

      // Reload attendance for the worker
      const attendance = await attendanceAPI.getAll(attendanceData.workerId);
      setData((prev) => ({ ...prev, attendance }));

      return {
        success: true,
        message: 'Attendance marked successfully',
      };
    } catch (error) {
      console.error('Error marking attendance:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while marking attendance',
      };
    }
  }, []);


  // ==================== ADVANCES ====================

  /**
   * Add advance payment
   */
  const addAdvance = useCallback(async (advanceData) => {
    try {
      // Validation
      if (!advanceData.workerId) {
        return {
          success: false,
          message: 'Worker is required',
        };
      }

      if (!advanceData.amount || advanceData.amount <= 0) {
        return {
          success: false,
          message: 'Advance amount must be greater than 0',
        };
      }

      if (!advanceData.reason || advanceData.reason.trim() === '') {
        return {
          success: false,
          message: 'Reason is required for advance payment',
        };
      }

      await advancesAPI.create({
        ...advanceData,
        amount: Number(advanceData.amount),
        reason: advanceData.reason.trim(),
        date: advanceData.date || new Date().toISOString().split('T')[0],
        status: advanceData.status || 'pending',
      });

      await loadData();
      return {
        success: true,
        message: 'Advance payment recorded successfully',
      };
    } catch (error) {
      console.error('Error adding advance:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while recording advance',
      };
    }
  }, [loadData]);

  /**
   * Update advance status (mark as deducted)
   */
  const deductAdvance = useCallback(async (advanceId, deductedFrom) => {
    try {
      await advancesAPI.update(advanceId, {
        status: 'deducted',
        deductedFrom,
      });

      await loadData();
      return {
        success: true,
        message: 'Advance marked as deducted',
      };
    } catch (error) {
      console.error('Error deducting advance:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating advance',
      };
    }
  }, [loadData]);

  // ==================== EXPENSES ====================

  /**
   * Add expense
   */
  const addExpense = useCallback(async (expenseData) => {
    try {
      // Validation
      if (!expenseData.companyId) {
        return {
          success: false,
          message: 'Company is required',
        };
      }

      if (!expenseData.amount || expenseData.amount <= 0) {
        return {
          success: false,
          message: 'Expense amount must be greater than 0',
        };
      }

      if (!expenseData.category) {
        return {
          success: false,
          message: 'Expense category is required',
        };
      }

      await expensesAPI.create({
        ...expenseData,
        amount: Number(expenseData.amount),
        date: expenseData.date || new Date().toISOString().split('T')[0],
        category: expenseData.category,
        items: expenseData.items || [],
      });

      await loadData();
      return {
        success: true,
        message: 'Expense recorded successfully',
      };
    } catch (error) {
      console.error('Error adding expense:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while recording expense',
      };
    }
  }, [loadData]);

  /**
   * Delete expense
   */
  const deleteExpense = useCallback(async (expenseId) => {
    try {
      await expensesAPI.delete(expenseId);
      await loadData();
      return {
        success: true,
        message: 'Expense deleted successfully',
      };
    } catch (error) {
      console.error('Error deleting expense:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while deleting expense',
      };
    }
  }, [loadData]);

  // ==================== LOANS ====================

  /**
   * Add loan
   */
  const addLoan = useCallback(async (loanData) => {
    try {
      // Validation
      if (!loanData.companyId) {
        return {
          success: false,
          message: 'Company is required',
        };
      }

      if (!loanData.amount || loanData.amount <= 0) {
        return {
          success: false,
          message: 'Loan amount must be greater than 0',
        };
      }

      await loansAPI.create({
        ...loanData,
        amount: Number(loanData.amount),
        interestRate: loanData.interestRate || 0,
        tenure: loanData.tenure || 12,
        paidInstallments: loanData.paidInstallments || 0,
        remainingAmount: loanData.remainingAmount || loanData.amount,
        status: loanData.status || 'active',
        loanDate: loanData.loanDate || new Date().toISOString().split('T')[0],
      });

      await loadData();
      return {
        success: true,
        message: 'Loan recorded successfully',
      };
    } catch (error) {
      console.error('Error adding loan:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while recording loan',
      };
    }
  }, [loadData]);

  /**
   * Update loan (mark installment paid)
   */
  const updateLoan = useCallback(async (loanId, updates) => {
    try {
      await loansAPI.update(loanId, updates);
      await loadData();
      return {
        success: true,
        message: 'Loan updated successfully',
      };
    } catch (error) {
      console.error('Error updating loan:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating loan',
      };
    }
  }, [loadData]);

  // ==================== SETTINGS ====================

  /**
   * Update settings
   */
  const updateSettings = useCallback(async (settingsUpdates) => {
    try {
      await settingsAPI.update(settingsUpdates);
      await loadData();
      return {
        success: true,
        message: 'Settings updated successfully',
      };
    } catch (error) {
      console.error('Error updating settings:', error);
      return {
        success: false,
        message: error.message || 'An error occurred while updating settings',
      };
    }
  }, [loadData]);

  // Helper function to load attendance for a worker
  const loadAttendance = useCallback(async (workerId, month = null) => {
    try {
      const attendance = await attendanceAPI.getAll(workerId, null, month);
      setData((prev) => ({ ...prev, attendance }));
    } catch (error) {
      console.error('Error loading attendance:', error);
    }
  }, []);

  const value = {
    ...data,
    isLoading,
    // Companies
    addCompany,
    updateCompany,
    deleteCompany,
    // Workers
    addWorker,
    updateWorker,
    deleteWorker,
    // Attendance
    markAttendance,
    loadAttendance,
    // Advances
    addAdvance,
    deductAdvance,
    // Expenses
    addExpense,
    deleteExpense,
    // Loans
    addLoan,
    updateLoan,
    // Settings
    updateSettings,
    // Utility
    reloadData: loadData,
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

/**
 * Hook to use DataContext
 */
export const useData = () => {
  const context = useContext(DataContext);

  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }

  return context;
};
