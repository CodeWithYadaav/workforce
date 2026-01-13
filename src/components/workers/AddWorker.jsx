import { useState, useEffect } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import { ArrowLeft, Save, X, AlertCircle, CheckCircle2, Building2 } from 'lucide-react';
import { formatDate } from '../../utils/dateHelpers.js';
import DatePicker from '../common/DatePicker.jsx';

/**
 * Add/Edit Worker Form Component
 * Handles both creating new workers and editing existing ones
 */
const AddWorker = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const companyIdParam = searchParams.get('companyId');
  const navigate = useNavigate();
  const { companies, workers, addWorker, updateWorker, isLoading } = useData();
  const isEditMode = !!id;

  // Find worker if editing
  const existingWorker = isEditMode
    ? workers.find((w) => w.id === id)
    : null;

  const [formData, setFormData] = useState({
    name: '',
    phoneNumber: '',
    companyId: companyIdParam || '',
    monthlyWage: '',
    joinDate: formatDate(new Date()),
    role: 'Labour',
    status: 'active',
    bankDetails: {
      accountNumber: '',
      ifscCode: '',
      bankName: '',
    },
    upiId: '',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });

  // Load existing worker data if editing
  useEffect(() => {
    if (existingWorker) {
      setFormData({
        name: existingWorker.name || '',
        phoneNumber: existingWorker.phoneNumber || '',
        companyId: existingWorker.companyId || '',
        monthlyWage: existingWorker.monthlyWage?.toString() || '',
        joinDate: existingWorker.joinDate || formatDate(new Date()),
        role: existingWorker.role || 'Labour',
        status: existingWorker.status || 'active',
        bankDetails: existingWorker.bankDetails || {
          accountNumber: '',
          ifscCode: '',
          bankName: '',
        },
        upiId: existingWorker.upiId || '',
      });
    }
  }, [existingWorker, id]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Worker name is required';
    }

    if (!formData.companyId) {
      newErrors.companyId = 'Company is required';
    }

    if (!formData.monthlyWage || Number(formData.monthlyWage) <= 0) {
      newErrors.monthlyWage = 'Monthly wage must be greater than 0';
    }

    if (!formData.joinDate) {
      newErrors.joinDate = 'Join date is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    
    if (name.startsWith('bankDetails.')) {
      const bankField = name.split('.')[1];
      setFormData((prev) => ({
        ...prev,
        bankDetails: {
          ...prev.bankDetails,
          [bankField]: value,
        },
      }));
    } else {
      setFormData((prev) => ({
        ...prev,
        [name]: value,
      }));
    }

    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    setSubmitMessage({ type: '', text: '' });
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
      const workerData = {
        name: formData.name.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        companyId: formData.companyId,
        monthlyWage: Number(formData.monthlyWage),
        joinDate: formData.joinDate,
        role: formData.role,
        status: formData.status,
        bankDetails: formData.bankDetails,
        upiId: formData.upiId.trim(),
      };

      let result;
      if (isEditMode) {
        result = await updateWorker(id, workerData);
      } else {
        result = await addWorker(workerData);
      }

      if (result.success) {
        setSubmitMessage({
          type: 'success',
          text: isEditMode
            ? 'Worker updated successfully!'
            : 'Worker added successfully!',
        });

        setTimeout(() => {
          if (isEditMode) {
            navigate(`/workers/${id}`);
          } else {
            navigate('/workers');
          }
        }, 1500);
      } else {
        setSubmitMessage({
          type: 'error',
          text: result.message || 'Failed to save worker',
        });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again.',
      });
      console.error('Error saving worker:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`/workers/${id}`);
    } else {
      navigate('/workers');
    }
  };

  if (isLoading && isEditMode && !existingWorker) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading worker...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (isEditMode && !existingWorker) {
    return (
      <Layout>
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-8 text-center">
          <AlertCircle className="w-16 h-16 text-danger-red mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">Worker Not Found</h2>
          <p className="text-text-secondary mb-6">
            The worker you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate('/workers')}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all"
          >
            Back to Workers
          </button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="max-w-3xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <button
            onClick={handleCancel}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
            aria-label="Go back"
          >
            <ArrowLeft className="w-6 h-6 text-gray-600" />
          </button>
          <div>
            <h1 className="text-3xl font-bold text-text-primary">
              {isEditMode ? 'Edit Worker' : 'Add New Worker'}
            </h1>
            <p className="text-text-secondary">
              {isEditMode
                ? 'Update worker information'
                : 'Fill in the details to add a new worker'}
            </p>
          </div>
        </div>

        {/* Form Card */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6 md:p-8 space-y-6">
          {/* Success/Error Message */}
          {submitMessage.text && (
            <div
              className={`p-4 rounded-lg flex items-center gap-3 ${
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

          {/* Worker Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
              Worker Name <span className="text-danger-red">*</span>
            </label>
            <input
              id="name"
              name="name"
              type="text"
              value={formData.name}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                errors.name ? 'border-danger-red' : 'border-gray-300 focus:border-primary-blue'
              }`}
              placeholder="e.g., Ramesh Kumar"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Company Selection */}
          <div>
            <label htmlFor="companyId" className="block text-sm font-semibold text-gray-700 mb-2">
              Company <span className="text-danger-red">*</span>
            </label>
            <div className="relative">
              <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                id="companyId"
                name="companyId"
                value={formData.companyId}
                onChange={handleChange}
                className={`w-full pl-10 pr-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer ${
                  errors.companyId ? 'border-danger-red' : 'border-gray-300 focus:border-primary-blue'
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

          {/* Phone Number */}
          <div>
            <label htmlFor="phoneNumber" className="block text-sm font-semibold text-gray-700 mb-2">
              Phone Number
            </label>
            <input
              id="phoneNumber"
              name="phoneNumber"
              type="text"
              value={formData.phoneNumber}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
              placeholder="+91-9876543210"
              disabled={isSubmitting}
            />
          </div>

          {/* Monthly Wage */}
          <div>
            <label htmlFor="monthlyWage" className="block text-sm font-semibold text-gray-700 mb-2">
              Monthly Wage (₹) <span className="text-danger-red">*</span>
            </label>
            <input
              id="monthlyWage"
              name="monthlyWage"
              type="text"
              inputMode="numeric"
              value={formData.monthlyWage}
              onChange={(e) => {
                const value = e.target.value.replace(/[^0-9]/g, '');
                handleChange({ target: { name: 'monthlyWage', value } });
              }}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                errors.monthlyWage
                  ? 'border-danger-red'
                  : 'border-gray-300 focus:border-primary-blue'
              }`}
              placeholder="15000"
              disabled={isSubmitting}
            />
            {errors.monthlyWage && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.monthlyWage}
              </p>
            )}
          </div>

          {/* Role */}
          <div>
            <label htmlFor="role" className="block text-sm font-semibold text-gray-700 mb-2">
              Role
            </label>
            <select
              id="role"
              name="role"
              value={formData.role}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px]"
              disabled={isSubmitting}
            >
              <option value="Labour">Labour</option>
              <option value="Munshi">Munshi</option>
            </select>
          </div>

          {/* Join Date */}
          <div>
            <DatePicker
              value={formData.joinDate}
              onChange={handleChange}
              name="joinDate"
              label={
                <>
                  Join Date <span className="text-danger-red">*</span>
                </>
              }
            />
            {errors.joinDate && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.joinDate}
              </p>
            )}
          </div>

          {/* Bank Details Section */}
          <div className="border-t-2 border-gray-200 pt-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">Bank Details</h3>
            
            <div className="space-y-4">
              <div>
                <label htmlFor="bankDetails.accountNumber" className="block text-sm font-semibold text-gray-700 mb-2">
                  Account Number
                </label>
                <input
                  id="bankDetails.accountNumber"
                  name="bankDetails.accountNumber"
                  type="text"
                  value={formData.bankDetails.accountNumber}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                  placeholder="Account number"
                  disabled={isSubmitting}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="bankDetails.ifscCode" className="block text-sm font-semibold text-gray-700 mb-2">
                    IFSC Code
                  </label>
                  <input
                    id="bankDetails.ifscCode"
                    name="bankDetails.ifscCode"
                    type="text"
                    value={formData.bankDetails.ifscCode}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none uppercase"
                    placeholder="IFSC0001234"
                    disabled={isSubmitting}
                  />
                </div>

                <div>
                  <label htmlFor="bankDetails.bankName" className="block text-sm font-semibold text-gray-700 mb-2">
                    Bank Name
                  </label>
                  <input
                    id="bankDetails.bankName"
                    name="bankDetails.bankName"
                    type="text"
                    value={formData.bankDetails.bankName}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                    placeholder="Bank name"
                    disabled={isSubmitting}
                  />
                </div>
              </div>

              <div>
                <label htmlFor="upiId" className="block text-sm font-semibold text-gray-700 mb-2">
                  UPI ID
                </label>
                <input
                  id="upiId"
                  name="upiId"
                  type="text"
                  value={formData.upiId}
                  onChange={handleChange}
                  className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                  placeholder="example@upi"
                  disabled={isSubmitting}
                />
              </div>
            </div>
          </div>

          {/* Status */}
          <div>
            <label htmlFor="status" className="block text-sm font-semibold text-gray-700 mb-2">
              Status
            </label>
            <select
              id="status"
              name="status"
              value={formData.status}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px]"
              disabled={isSubmitting}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 pt-4">
            <button
              type="submit"
              disabled={isSubmitting}
              className="flex-1 bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-3 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none min-h-[44px] flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  <span>{isEditMode ? 'Update Worker' : 'Add Worker'}</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleCancel}
              disabled={isSubmitting}
              className="px-6 py-3 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold rounded-lg transition-all min-h-[44px] flex items-center justify-center gap-2"
            >
              <X className="w-5 h-5" />
              Cancel
            </button>
          </div>
        </form>
      </div>
    </Layout>
  );
};

export default AddWorker;

