import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  Plus,
  Building2,
  Users,
  CreditCard,
  AlertCircle,
  CheckCircle2,
  X,
  Calendar,
} from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { formatDateIndian } from '../../utils/dateHelpers.js';
import DatePicker from '../common/DatePicker.jsx';

/**
 * Advance Payment Component
 * Record and manage advance payments to workers
 */
const AdvancePayment = () => {
  const { companies, workers, advances, addAdvance, isLoading } = useData();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [formData, setFormData] = useState({
    amount: '',
    reason: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });

  // Get company workers
  const companyWorkers = selectedCompanyId
    ? workers.filter((w) => w.companyId === selectedCompanyId && w.status === 'active')
    : [];

  // Get advances for selected worker
  const workerAdvances = advances.filter((a) => a.workerId === selectedWorkerId);

  // Auto-select first worker when company changes
  useEffect(() => {
    if (selectedCompanyId && companyWorkers.length > 0 && !selectedWorkerId) {
      setSelectedWorkerId(companyWorkers[0].id);
    }
  }, [selectedCompanyId, companyWorkers, selectedWorkerId]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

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
      date: e.target.value,
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedCompanyId) {
      newErrors.companyId = 'Company is required';
    }

    if (!selectedWorkerId) {
      newErrors.workerId = 'Worker is required';
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      newErrors.amount = 'Advance amount must be greater than 0';
    }

    if (!formData.reason.trim()) {
      newErrors.reason = 'Reason is required for advance payment';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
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
      const result = await addAdvance({
        workerId: selectedWorkerId,
        companyId: selectedCompanyId,
        amount: Number(formData.amount),
        reason: formData.reason.trim(),
        date: formData.date,
        status: 'pending',
      });

      if (result.success) {
        setSubmitMessage({
          type: 'success',
          text: 'Advance payment recorded successfully!',
        });

        // Reset form
        setFormData({
          amount: '',
          reason: '',
          date: new Date().toISOString().split('T')[0],
        });

        setTimeout(() => {
          setSubmitMessage({ type: '', text: '' });
        }, 3000);
      } else {
        setSubmitMessage({
          type: 'error',
          text: result.message || 'Failed to record advance payment',
        });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again.',
      });
      console.error('Error recording advance:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading...</p>
          </div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">Advance Payments</h1>
          <p className="text-text-secondary">
            Record advance payments to workers
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Form Section */}
          <div className="lg:col-span-2 space-y-6">
            {/* Record Advance Form */}
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
              <h2 className="text-xl font-bold text-text-primary mb-6">Record Advance Payment</h2>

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
                {/* Company Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Company <span className="text-danger-red">*</span>
                  </label>
                  <div className="relative">
                    <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={selectedCompanyId}
                      onChange={(e) => {
                        setSelectedCompanyId(e.target.value);
                        setSelectedWorkerId('');
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.companyId;
                          return newErrors;
                        });
                      }}
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer ${
                        errors.companyId
                          ? 'border-danger-red'
                          : 'border-gray-300 focus:border-primary-blue'
                      }`}
                      disabled={isSubmitting}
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
                  {errors.companyId && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.companyId}
                    </p>
                  )}
                </div>

                {/* Worker Selection */}
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Worker <span className="text-danger-red">*</span>
                  </label>
                  <div className="relative">
                    <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <select
                      value={selectedWorkerId}
                      onChange={(e) => {
                        setSelectedWorkerId(e.target.value);
                        setErrors((prev) => {
                          const newErrors = { ...prev };
                          delete newErrors.workerId;
                          return newErrors;
                        });
                      }}
                      disabled={!selectedCompanyId || companyWorkers.length === 0 || isSubmitting}
                      className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                        errors.workerId
                          ? 'border-danger-red'
                          : 'border-gray-300 focus:border-primary-blue'
                      }`}
                    >
                      <option value="">Select Worker</option>
                      {companyWorkers.map((worker) => (
                        <option key={worker.id} value={worker.id}>
                          {worker.name} ({worker.role || 'Labour'})
                        </option>
                      ))}
                    </select>
                    <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                      <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>
                  {errors.workerId && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.workerId}
                    </p>
                  )}
                </div>

                {/* Amount */}
                <div>
                  <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2">
                    Advance Amount (₹) <span className="text-danger-red">*</span>
                  </label>
                  <input
                    id="amount"
                    name="amount"
                    type="text"
                    inputMode="numeric"
                    value={formData.amount}
                    onChange={(e) => {
                      const value = e.target.value.replace(/[^0-9]/g, '');
                      handleChange({ target: { name: 'amount', value } });
                    }}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                      errors.amount
                        ? 'border-danger-red'
                        : 'border-gray-300 focus:border-primary-blue'
                    }`}
                    placeholder="5000"
                    disabled={isSubmitting}
                  />
                  {errors.amount && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.amount}
                    </p>
                  )}
                </div>

                {/* Reason */}
                <div>
                  <label htmlFor="reason" className="block text-sm font-semibold text-gray-700 mb-2">
                    Reason <span className="text-danger-red">*</span>
                  </label>
                  <textarea
                    id="reason"
                    name="reason"
                    value={formData.reason}
                    onChange={handleChange}
                    rows={3}
                    className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none resize-none ${
                      errors.reason
                        ? 'border-danger-red'
                        : 'border-gray-300 focus:border-primary-blue'
                    }`}
                    placeholder="e.g., Medical emergency, Family need, etc."
                    disabled={isSubmitting}
                  />
                  {errors.reason && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.reason}
                    </p>
                  )}
                </div>

                {/* Date */}
                <div>
                  <DatePicker
                    value={formData.date}
                    onChange={handleDateChange}
                    name="date"
                    label={
                      <>
                        Payment Date <span className="text-danger-red">*</span>
                      </>
                    }
                  />
                  {errors.date && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.date}
                    </p>
                  )}
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none min-h-[44px] flex items-center justify-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Recording...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-5 h-5" />
                      <span>Record Advance</span>
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>

          {/* Advance History Sidebar */}
          <div className="space-y-6">
            {/* Worker Info */}
            {selectedWorker && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
                <h3 className="text-lg font-bold text-text-primary mb-4">Worker Info</h3>
                <div className="space-y-2">
                  <p className="text-gray-600">
                    <span className="font-semibold">Name:</span> {selectedWorker.name}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold">Role:</span> {selectedWorker.role || 'Labour'}
                  </p>
                  <p className="text-gray-600">
                    <span className="font-semibold">Monthly Wage:</span>{' '}
                    {formatCurrency(selectedWorker.monthlyWage || 0)}
                  </p>
                </div>
              </div>
            )}

            {/* Advance History */}
            {selectedWorkerId && (
              <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
                <h3 className="text-lg font-bold text-text-primary mb-4">Advance History</h3>
                {workerAdvances.length > 0 ? (
                  <div className="space-y-3 max-h-96 overflow-y-auto scrollbar-thin">
                    {workerAdvances.map((advance) => (
                      <div
                        key={advance.id}
                        className="p-4 bg-gray-50 rounded-lg border border-gray-200"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-semibold text-gray-900">
                            {formatCurrency(advance.amount)}
                          </span>
                          <span
                            className={`px-2 py-1 rounded-full text-xs font-medium ${
                              advance.status === 'deducted'
                                ? 'bg-success-green/10 text-success-green'
                                : 'bg-warning-orange/10 text-warning-orange'
                            }`}
                          >
                            {advance.status === 'deducted' ? 'Deducted' : 'Pending'}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-1">{advance.reason}</p>
                        <p className="text-xs text-gray-500">
                          {formatDateIndian(advance.date)}
                          {advance.deductedFrom &&
                            ` • Deducted from ${advance.deductedFrom}`}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-text-secondary text-center py-4">
                    No advances recorded yet
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default AdvancePayment;

