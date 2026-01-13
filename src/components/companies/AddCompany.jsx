import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import { ArrowLeft, Save, X, AlertCircle, CheckCircle2 } from 'lucide-react';
import { getCurrentMonth } from '../../utils/dateHelpers.js';
import MonthSelector from '../common/MonthSelector.jsx';

/**
 * Add/Edit Company Form Component
 * Handles both creating new companies and editing existing ones
 */
const AddCompany = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { companies, addCompany, updateCompany, isLoading } = useData();
  const isEditMode = !!id;

  // Find company if editing
  const existingCompany = isEditMode
    ? companies.find((c) => c.id === id)
    : null;

  const [formData, setFormData] = useState({
    name: '',
    address: '',
    contractHolder: '',
    startMonth: getCurrentMonth(),
    monthlyBudget: '',
    numberOfWorkers: '',
    status: 'active',
  });

  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });

  // Load existing company data if editing
  useEffect(() => {
    if (existingCompany) {
      setFormData({
        name: existingCompany.name || '',
        address: existingCompany.address || '',
        contractHolder: existingCompany.contractHolder || '',
        startMonth: existingCompany.startMonth || getCurrentMonth(),
        monthlyBudget: existingCompany.monthlyBudget?.toString() || '',
        numberOfWorkers: existingCompany.numberOfWorkers?.toString() || '',
        status: existingCompany.status || 'active',
      });
    }
  }, [existingCompany, id]);

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Company name is required';
    }

    if (!formData.contractHolder.trim()) {
      newErrors.contractHolder = 'Contract holder name is required';
    }

            if (!formData.monthlyBudget || Number(formData.monthlyBudget) <= 0) {
              newErrors.monthlyBudget = 'Monthly budget must be greater than 0';
            }

    if (!formData.startMonth) {
      newErrors.startMonth = 'Start month is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    // Clear error for this field
    if (errors[name]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
    // Clear submit message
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
      const companyData = {
        name: formData.name.trim(),
        address: formData.address.trim(),
        contractHolder: formData.contractHolder.trim(),
        startMonth: formData.startMonth,
        monthlyBudget: Number(formData.monthlyBudget) || 0,
        numberOfWorkers: Number(formData.numberOfWorkers) || 0,
        status: formData.status,
      };

      let result;
      if (isEditMode) {
        result = await updateCompany(id, companyData);
      } else {
        result = await addCompany(companyData);
      }

      if (result.success) {
        setSubmitMessage({
          type: 'success',
          text: isEditMode
            ? 'Company updated successfully!'
            : 'Company added successfully!',
        });

        // Redirect after short delay
        setTimeout(() => {
          if (isEditMode) {
            navigate(`/companies/${id}`);
          } else {
            navigate('/companies');
          }
        }, 1500);
      } else {
        setSubmitMessage({
          type: 'error',
          text: result.message || 'Failed to save company',
        });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again.',
      });
      console.error('Error saving company:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = () => {
    if (isEditMode) {
      navigate(`/companies/${id}`);
    } else {
      navigate('/companies');
    }
  };

  if (isLoading && isEditMode && !existingCompany) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading company...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (isEditMode && !existingCompany) {
    return (
      <Layout>
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-8 text-center">
          <AlertCircle className="w-16 h-16 text-danger-red mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">Company Not Found</h2>
          <p className="text-text-secondary mb-6">
            The company you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate('/companies')}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all"
          >
            Back to Companies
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
              {isEditMode ? 'Edit Company' : 'Add New Company'}
            </h1>
            <p className="text-text-secondary">
              {isEditMode
                ? 'Update company information'
                : 'Fill in the details to add a new company'}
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

          {/* Company Name */}
          <div>
            <label htmlFor="name" className="block text-sm font-semibold text-gray-700 mb-2">
              Company Name <span className="text-danger-red">*</span>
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
              placeholder="e.g., AP Industries"
              disabled={isSubmitting}
            />
            {errors.name && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.name}
              </p>
            )}
          </div>

          {/* Contract Holder */}
          <div>
            <label htmlFor="contractHolder" className="block text-sm font-semibold text-gray-700 mb-2">
              Contract Holder Name <span className="text-danger-red">*</span>
            </label>
            <input
              id="contractHolder"
              name="contractHolder"
              type="text"
              value={formData.contractHolder}
              onChange={handleChange}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                errors.contractHolder
                  ? 'border-danger-red'
                  : 'border-gray-300 focus:border-primary-blue'
              }`}
              placeholder="Name on contract"
              disabled={isSubmitting}
            />
            {errors.contractHolder && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.contractHolder}
              </p>
            )}
          </div>

          {/* Address */}
          <div>
            <label htmlFor="address" className="block text-sm font-semibold text-gray-700 mb-2">
              Address
            </label>
            <textarea
              id="address"
              name="address"
              value={formData.address}
              onChange={handleChange}
              rows={3}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none resize-none"
              placeholder="Full company address"
              disabled={isSubmitting}
            />
          </div>

          {/* Start Month */}
          <div>
            <MonthSelector
              value={formData.startMonth}
              onChange={handleChange}
              label={
                <>
                  Start Month <span className="text-danger-red">*</span>
                </>
              }
            />
            {errors.startMonth && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.startMonth}
              </p>
            )}
          </div>

          {/* Monthly Budget */}
          <div>
            <label htmlFor="monthlyBudget" className="block text-sm font-semibold text-gray-700 mb-2">
              Monthly Budget (₹) <span className="text-danger-red">*</span>
            </label>
            <input
              id="monthlyBudget"
              name="monthlyBudget"
              type="text"
              inputMode="numeric"
              value={formData.monthlyBudget}
              onChange={(e) => {
                // Only allow numbers
                const value = e.target.value.replace(/[^0-9]/g, '');
                handleChange({ target: { name: 'monthlyBudget', value } });
              }}
              className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none ${
                errors.monthlyBudget
                  ? 'border-danger-red'
                  : 'border-gray-300 focus:border-primary-blue'
              }`}
              placeholder="1000000"
              disabled={isSubmitting}
            />
            {errors.monthlyBudget && (
              <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                <AlertCircle className="w-4 h-4" />
                {errors.monthlyBudget}
              </p>
            )}
          </div>

          {/* Number of Workers */}
          <div>
            <label htmlFor="numberOfWorkers" className="block text-sm font-semibold text-gray-700 mb-2">
              Number of Workers
            </label>
            <input
              id="numberOfWorkers"
              name="numberOfWorkers"
              type="number"
              min="0"
              value={formData.numberOfWorkers}
              onChange={handleChange}
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
              placeholder="30"
              disabled={isSubmitting}
            />
            <p className="text-xs text-gray-500 mt-1">
              Expected number of workers (can be updated later)
            </p>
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
                  <span>{isEditMode ? 'Update Company' : 'Add Company'}</span>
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

export default AddCompany;

