import { useState } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  Plus,
  Building2,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  TrendingUp,
  Calendar,
  Trash2,
  Edit2,
} from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { formatDateIndian } from '../../utils/dateHelpers.js';
import DatePicker from '../common/DatePicker.jsx';

/**
 * Loan Management Component
 * Track company-related loans with EMI and repayment tracking
 */
const LoanManagement = () => {
  const { companies, loans, addLoan, updateLoan, deleteLoan, isLoading } = useData();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    purpose: '',
    loanDate: new Date().toISOString().split('T')[0],
    interestRate: '',
    tenure: '',
    emiAmount: '',
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);
  const [editingLoan, setEditingLoan] = useState(null);

  // Filter loans by company
  const companyLoans = selectedCompanyId
    ? loans.filter((l) => l.companyId === selectedCompanyId)
    : [];

  // Calculate EMI when amount, interest rate, or tenure changes
  const calculateEMI = () => {
    const principal = Number(formData.amount) || 0;
    const rate = Number(formData.interestRate) || 0;
    const months = Number(formData.tenure) || 0;

    if (principal > 0 && rate > 0 && months > 0) {
      const monthlyRate = rate / 100 / 12;
      const emi =
        (principal *
          monthlyRate *
          Math.pow(1 + monthlyRate, months)) /
        (Math.pow(1 + monthlyRate, months) - 1);
      return Math.round(emi);
    }
    return 0;
  };


  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      const newData = { ...prev, [name]: value };
      
      // Auto-calculate EMI
      if (name === 'amount' || name === 'interestRate' || name === 'tenure') {
        const principal = Number(newData.amount) || 0;
        const rate = Number(newData.interestRate) || 0;
        const months = Number(newData.tenure) || 0;
        
        if (principal > 0 && rate > 0 && months > 0) {
          const monthlyRate = rate / 100 / 12;
          const emi =
            (principal *
              monthlyRate *
              Math.pow(1 + monthlyRate, months)) /
            (Math.pow(1 + monthlyRate, months) - 1);
          newData.emiAmount = Math.round(emi).toString();
        }
      }
      
      return newData;
    });

    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setSubmitMessage({ type: '', text: '' });
  };

  const handleDateChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      loanDate: e.target.value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedCompanyId) {
      newErrors.companyId = 'Company is required';
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      newErrors.amount = 'Loan amount must be greater than 0';
    }

    if (!formData.purpose.trim()) {
      newErrors.purpose = 'Purpose is required';
    }

    if (!formData.loanDate) {
      newErrors.loanDate = 'Loan date is required';
    }

    if (formData.interestRate && Number(formData.interestRate) < 0) {
      newErrors.interestRate = 'Interest rate cannot be negative';
    }

    if (formData.tenure && Number(formData.tenure) <= 0) {
      newErrors.tenure = 'Tenure must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      setSubmitMessage({
        type: 'error',
        text: 'Please fix the errors before submitting',
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage({ type: '', text: '' });

    try {
      const loanData = {
        companyId: selectedCompanyId,
        amount: Number(formData.amount),
        purpose: formData.purpose.trim(),
        loanDate: formData.loanDate,
        interestRate: formData.interestRate ? Number(formData.interestRate) : 0,
        tenure: formData.tenure ? Number(formData.tenure) : 0,
        emiAmount: formData.emiAmount ? Number(formData.emiAmount) : 0,
        paidInstallments: editingLoan?.paidInstallments || 0,
        remainingAmount: Number(formData.amount),
        status: editingLoan?.status || 'active',
      };

      let result;
      if (editingLoan) {
        result = await updateLoan(editingLoan.id, loanData);
      } else {
        result = await addLoan(loanData);
      }

      if (result.success) {
        setSubmitMessage({
          type: 'success',
          text: editingLoan
            ? 'Loan updated successfully!'
            : 'Loan recorded successfully!',
        });

        // Reset form
        setFormData({
          amount: '',
          purpose: '',
          loanDate: new Date().toISOString().split('T')[0],
          interestRate: '',
          tenure: '',
          emiAmount: '',
        });
        setShowForm(false);
        setEditingLoan(null);

        setTimeout(() => {
          setSubmitMessage({ type: '', text: '' });
        }, 3000);
      } else {
        setSubmitMessage({
          type: 'error',
          text: result.message || 'Failed to save loan',
        });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again.',
      });
      console.error('Error saving loan:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEdit = (loan) => {
    setEditingLoan(loan);
    setFormData({
      amount: loan.amount.toString(),
      purpose: loan.purpose,
      loanDate: loan.loanDate,
      interestRate: loan.interestRate?.toString() || '',
      tenure: loan.tenure?.toString() || '',
      emiAmount: loan.emiAmount?.toString() || '',
    });
    setShowForm(true);
  };

  const handleDelete = async (loanId) => {
    if (window.confirm('Are you sure you want to delete this loan?')) {
      const result = await deleteLoan(loanId);
      if (!result.success) {
        alert(result.message || 'Failed to delete loan');
      }
    }
  };

  const handleRecordPayment = async (loan) => {
    const paidInstallments = (loan.paidInstallments || 0) + 1;
    const totalPaid = paidInstallments * (loan.emiAmount || 0);
    const remainingAmount = Math.max(0, loan.amount - totalPaid);
    const status = remainingAmount <= 0 ? 'closed' : 'active';

    const result = await updateLoan(loan.id, {
      ...loan,
      paidInstallments,
      remainingAmount,
      status,
    });

    if (!result.success) {
      alert(result.message || 'Failed to record payment');
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading loans...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-text-primary mb-2">Loan Management</h1>
            <p className="text-text-secondary">
              Track company-related loans and repayments
            </p>
          </div>
          <button
            onClick={() => {
              setShowForm(!showForm);
              setEditingLoan(null);
              setFormData({
                amount: '',
                purpose: '',
                loanDate: new Date().toISOString().split('T')[0],
                interestRate: '',
                tenure: '',
                emiAmount: '',
              });
            }}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
          >
            <Plus className="w-5 h-5" />
            {showForm ? 'Cancel' : 'Add Loan'}
          </button>
        </div>

        {/* Company Selection */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <label className="block text-sm font-semibold text-gray-700 mb-2">
            Select Company
          </label>
          <div className="relative">
            <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={selectedCompanyId}
              onChange={(e) => {
                setSelectedCompanyId(e.target.value);
                setShowForm(false);
                setEditingLoan(null);
              }}
              className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer"
            >
              <option value="">Select Company</option>
              {companies
                .filter((c) => c.status === 'active')
                .map((company) => (
                  <option key={company.id} value={company.id}>
                    {company.name}
                  </option>
                ))}
            </select>
            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
              <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        {/* Add/Edit Loan Form */}
        {showForm && selectedCompanyId && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h2 className="text-xl font-bold text-text-primary mb-6">
              {editingLoan ? 'Edit Loan' : 'Add New Loan'}
            </h2>

            {/* Success/Error Message */}
            {submitMessage.text && (
              <div
                className={`mb-6 p-4 rounded-lg flex items-center gap-3 ${
                  submitMessage.type === 'success'
                    ? 'bg-success-green/10 border-2 border-success-green'
                    : 'bg-danger-red/10 border-2 border-danger-red'
                }`}
              >
                {submitMessage.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-success-green flex-shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-danger-red flex-shrink-0" />
                )}
                <p
                  className={
                    submitMessage.type === 'success'
                      ? 'text-success-green font-medium'
                      : 'text-danger-red font-medium'
                  }
                >
                  {submitMessage.text}
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Loan Amount */}
              <div>
                <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2">
                  Loan Amount (₹) <span className="text-danger-red">*</span>
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  value={formData.amount}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                    errors.amount
                      ? 'border-danger-red'
                      : 'border-gray-300 focus:border-primary-blue'
                  }`}
                  placeholder="100000"
                  disabled={isSubmitting}
                />
                {errors.amount && (
                  <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.amount}
                  </p>
                )}
              </div>

              {/* Purpose */}
              <div>
                <label htmlFor="purpose" className="block text-sm font-semibold text-gray-700 mb-2">
                  Purpose <span className="text-danger-red">*</span>
                </label>
                <input
                  id="purpose"
                  name="purpose"
                  type="text"
                  value={formData.purpose}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                    errors.purpose
                      ? 'border-danger-red'
                      : 'border-gray-300 focus:border-primary-blue'
                  }`}
                  placeholder="e.g., Equipment purchase, Working capital"
                  disabled={isSubmitting}
                />
                {errors.purpose && (
                  <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.purpose}
                  </p>
                )}
              </div>

              {/* Loan Date */}
              <div>
                <DatePicker
                  value={formData.loanDate}
                  onChange={handleDateChange}
                  name="loanDate"
                  label={
                    <>
                      Loan Date <span className="text-danger-red">*</span>
                    </>
                  }
                />
                {errors.loanDate && (
                  <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.loanDate}
                  </p>
                )}
              </div>

              {/* Interest Rate and Tenure */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label htmlFor="interestRate" className="block text-sm font-semibold text-gray-700 mb-2">
                    Interest Rate (% per annum)
                  </label>
                  <input
                    id="interestRate"
                    name="interestRate"
                    type="text"
                    inputMode="numeric"
                    value={formData.interestRate}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                      errors.interestRate
                        ? 'border-danger-red'
                        : 'border-gray-300 focus:border-primary-blue'
                    }`}
                    placeholder="12"
                    disabled={isSubmitting}
                  />
                  {errors.interestRate && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.interestRate}
                    </p>
                  )}
                </div>

                <div>
                  <label htmlFor="tenure" className="block text-sm font-semibold text-gray-700 mb-2">
                    Tenure (months)
                  </label>
                  <input
                    id="tenure"
                    name="tenure"
                    type="text"
                    inputMode="numeric"
                    value={formData.tenure}
                    onChange={handleChange}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                      errors.tenure
                        ? 'border-danger-red'
                        : 'border-gray-300 focus:border-primary-blue'
                    }`}
                    placeholder="12"
                    disabled={isSubmitting}
                  />
                  {errors.tenure && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.tenure}
                    </p>
                  )}
                </div>
              </div>

              {/* EMI Amount (Auto-calculated) */}
              {formData.emiAmount && (
                <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-gray-600 mb-1">Calculated EMI Amount</p>
                  <p className="text-2xl font-bold text-primary-blue">
                    {formatCurrency(Number(formData.emiAmount))}
                  </p>
                </div>
              )}

              {/* Submit Button */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none min-h-[44px] flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-5 h-5" />
                    <span>{editingLoan ? 'Update Loan' : 'Add Loan'}</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Loans List */}
        {selectedCompanyId && (
          <div className="space-y-6">
            {companyLoans.length > 0 ? (
              companyLoans.map((loan) => {
                const totalPaid = (loan.paidInstallments || 0) * (loan.emiAmount || 0);
                const progress = loan.amount > 0 ? (totalPaid / loan.amount) * 100 : 0;

                return (
                  <div
                    key={loan.id}
                    className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <CreditCard className="w-6 h-6 text-primary-blue" />
                          <h3 className="text-xl font-bold text-gray-900">
                            {formatCurrency(loan.amount)}
                          </h3>
                          <span
                            className={`px-3 py-1 rounded-full text-sm font-medium ${
                              loan.status === 'active'
                                ? 'bg-success-green/10 text-success-green'
                                : 'bg-gray-100 text-gray-600'
                            }`}
                          >
                            {loan.status === 'active' ? 'Active' : 'Closed'}
                          </span>
                        </div>
                        <p className="text-gray-600 mb-4">{loan.purpose}</p>

                        {/* Loan Details */}
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                          <div>
                            <p className="text-sm text-gray-600">Loan Date</p>
                            <p className="font-semibold text-gray-900">
                              {formatDateIndian(loan.loanDate)}
                            </p>
                          </div>
                          {loan.interestRate > 0 && (
                            <div>
                              <p className="text-sm text-gray-600">Interest Rate</p>
                              <p className="font-semibold text-gray-900">
                                {loan.interestRate}% p.a.
                              </p>
                            </div>
                          )}
                          {loan.tenure > 0 && (
                            <div>
                              <p className="text-sm text-gray-600">Tenure</p>
                              <p className="font-semibold text-gray-900">
                                {loan.tenure} months
                              </p>
                            </div>
                          )}
                          {loan.emiAmount > 0 && (
                            <div>
                              <p className="text-sm text-gray-600">EMI Amount</p>
                              <p className="font-semibold text-gray-900">
                                {formatCurrency(loan.emiAmount)}
                              </p>
                            </div>
                          )}
                        </div>

                        {/* Progress Bar */}
                        <div className="mb-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-600">Repayment Progress</span>
                            <span className="font-semibold text-gray-900">
                              {loan.paidInstallments || 0} / {loan.tenure || 'N/A'} installments
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-3">
                            <div
                              className="bg-primary-blue h-3 rounded-full transition-all"
                              style={{ width: `${Math.min(progress, 100)}%` }}
                            ></div>
                          </div>
                        </div>

                        {/* Financial Summary */}
                        <div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                          <div>
                            <p className="text-sm text-gray-600">Total Paid</p>
                            <p className="font-bold text-success-green">
                              {formatCurrency(totalPaid)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Remaining</p>
                            <p className="font-bold text-warning-orange">
                              {formatCurrency(loan.remainingAmount || loan.amount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-sm text-gray-600">Loan Amount</p>
                            <p className="font-bold text-gray-900">
                              {formatCurrency(loan.amount)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 ml-4">
                        {loan.status === 'active' && (
                          <button
                            onClick={() => handleRecordPayment(loan)}
                            className="p-2 bg-success-green hover:bg-success-light text-white rounded-lg transition-all"
                            title="Record Payment"
                          >
                            <CheckCircle2 className="w-5 h-5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleEdit(loan)}
                          className="p-2 bg-primary-blue hover:bg-primary-blue-dark text-white rounded-lg transition-all"
                          title="Edit Loan"
                        >
                          <Edit2 className="w-5 h-5" />
                        </button>
                        <button
                          onClick={() => handleDelete(loan.id)}
                          className="p-2 bg-danger-red hover:bg-danger-light text-white rounded-lg transition-all"
                          title="Delete Loan"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
                <CreditCard className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-text-primary mb-2">No Loans</h3>
                <p className="text-text-secondary">
                  No loans recorded for this company yet
                </p>
              </div>
            )}
          </div>
        )}

        {!selectedCompanyId && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
            <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">Select Company</h3>
            <p className="text-text-secondary">
              Please select a company to view loans
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default LoanManagement;

