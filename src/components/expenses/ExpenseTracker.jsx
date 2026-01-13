import { useState } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  Plus,
  Building2,
  ShoppingCart,
  Receipt,
  AlertCircle,
  CheckCircle2,
  X,
  Trash2,
} from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { formatDateIndian } from '../../utils/dateHelpers.js';
import DatePicker from '../common/DatePicker.jsx';

/**
 * Expense Tracker Component
 * Track grocery and miscellaneous expenses
 */
const ExpenseTracker = () => {
  const { companies, expenses, addExpense, deleteExpense, isLoading } = useData();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    category: 'grocery',
    amount: '',
    description: '',
    items: [{ name: '', quantity: '', price: '' }],
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState({ type: '', text: '' });
  const [showForm, setShowForm] = useState(false);

  // Filter expenses by company
  const companyExpenses = selectedCompanyId
    ? expenses.filter((e) => e.companyId === selectedCompanyId)
    : [];

  // Group expenses by month
  const expensesByMonth = companyExpenses.reduce((acc, expense) => {
    const month = expense.date.substring(0, 7);
    if (!acc[month]) {
      acc[month] = [];
    }
    acc[month].push(expense);
    return acc;
  }, {});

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

  const handleItemChange = (index, field, value) => {
    setFormData((prev) => {
      const newItems = [...prev.items];
      newItems[index] = { ...newItems[index], [field]: value };
      return { ...prev, items: newItems };
    });
  };

  const addItemRow = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { name: '', quantity: '', price: '' }],
    }));
  };

  const removeItemRow = (index) => {
    if (formData.items.length > 1) {
      setFormData((prev) => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index),
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!selectedCompanyId) {
      newErrors.companyId = 'Company is required';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    if (!formData.category) {
      newErrors.category = 'Category is required';
    }

    if (!formData.amount || Number(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Description is required';
    }

    // Validate items if category is grocery
    if (formData.category === 'grocery') {
      const hasInvalidItems = formData.items.some(
        (item) => !item.name.trim() || !item.quantity.trim() || !item.price.trim()
      );
      if (hasInvalidItems) {
        newErrors.items = 'All item fields are required';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const calculateTotalFromItems = () => {
    return formData.items.reduce((sum, item) => {
      const price = Number(item.price) || 0;
      return sum + price;
    }, 0);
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
      const expenseData = {
        companyId: selectedCompanyId,
        date: formData.date,
        category: formData.category,
        amount: Number(formData.amount),
        description: formData.description.trim(),
        items: formData.category === 'grocery' ? formData.items.filter(
          (item) => item.name.trim() && item.quantity.trim() && item.price.trim()
        ).map((item) => ({
          name: item.name.trim(),
          quantity: item.quantity.trim(),
          price: Number(item.price) || 0,
        })) : [],
      };

      const result = await addExpense(expenseData);

      if (result.success) {
        setSubmitMessage({
          type: 'success',
          text: 'Expense recorded successfully!',
        });

        // Reset form
        setFormData({
          date: new Date().toISOString().split('T')[0],
          category: 'grocery',
          amount: '',
          description: '',
          items: [{ name: '', quantity: '', price: '' }],
        });
        setShowForm(false);

        setTimeout(() => {
          setSubmitMessage({ type: '', text: '' });
        }, 3000);
      } else {
        setSubmitMessage({
          type: 'error',
          text: result.message || 'Failed to record expense',
        });
      }
    } catch (error) {
      setSubmitMessage({
        type: 'error',
        text: 'An error occurred. Please try again.',
      });
      console.error('Error recording expense:', error);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = async (expenseId) => {
    if (window.confirm('Are you sure you want to delete this expense?')) {
      const result = await deleteExpense(expenseId);
      if (!result.success) {
        alert(result.message || 'Failed to delete expense');
      }
    }
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading expenses...</p>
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
            <h1 className="text-3xl font-bold text-text-primary mb-2">Expense Tracker</h1>
            <p className="text-text-secondary">
              Track grocery and miscellaneous expenses
            </p>
          </div>
          <button
            onClick={() => setShowForm(!showForm)}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
          >
            <Plus className="w-5 h-5" />
            {showForm ? 'Cancel' : 'Add Expense'}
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

        {/* Add Expense Form */}
        {showForm && selectedCompanyId && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h2 className="text-xl font-bold text-text-primary mb-6">Add New Expense</h2>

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
              {/* Date */}
              <div>
                <DatePicker
                  value={formData.date}
                  onChange={handleDateChange}
                  name="date"
                  label={
                    <>
                      Expense Date <span className="text-danger-red">*</span>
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

              {/* Category */}
              <div>
                <label htmlFor="category" className="block text-sm font-semibold text-gray-700 mb-2">
                  Category <span className="text-danger-red">*</span>
                </label>
                <select
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleChange}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer ${
                    errors.category
                      ? 'border-danger-red'
                      : 'border-gray-300 focus:border-primary-blue'
                  }`}
                  disabled={isSubmitting}
                >
                  <option value="grocery">Grocery</option>
                  <option value="transport">Transport</option>
                  <option value="misc">Miscellaneous</option>
                </select>
                {errors.category && (
                  <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.category}
                  </p>
                )}
              </div>

              {/* Description */}
              <div>
                <label htmlFor="description" className="block text-sm font-semibold text-gray-700 mb-2">
                  Description <span className="text-danger-red">*</span>
                </label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  rows={3}
                  className={`w-full px-4 py-3 border-2 rounded-lg focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none resize-none ${
                    errors.description
                      ? 'border-danger-red'
                      : 'border-gray-300 focus:border-primary-blue'
                  }`}
                  placeholder="e.g., Monthly ration for workers"
                  disabled={isSubmitting}
                />
                {errors.description && (
                  <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                    <AlertCircle className="w-4 h-4" />
                    {errors.description}
                  </p>
                )}
              </div>

              {/* Grocery Items */}
              {formData.category === 'grocery' && (
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Items <span className="text-danger-red">*</span>
                  </label>
                  <div className="space-y-3">
                    {formData.items.map((item, index) => (
                      <div key={index} className="grid grid-cols-12 gap-3 items-end">
                        <div className="col-span-5">
                          <input
                            type="text"
                            value={item.name}
                            onChange={(e) =>
                              handleItemChange(index, 'name', e.target.value)
                            }
                            placeholder="Item name"
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="text"
                            value={item.quantity}
                            onChange={(e) =>
                              handleItemChange(index, 'quantity', e.target.value)
                            }
                            placeholder="Quantity"
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="col-span-3">
                          <input
                            type="text"
                            inputMode="numeric"
                            value={item.price}
                            onChange={(e) => {
                              const value = e.target.value.replace(/[^0-9.]/g, '');
                              handleItemChange(index, 'price', value);
                            }}
                            placeholder="Price"
                            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none"
                            disabled={isSubmitting}
                          />
                        </div>
                        <div className="col-span-1">
                          {formData.items.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeItemRow(index)}
                              className="w-full p-3 bg-danger-red hover:bg-danger-light text-white rounded-lg transition-all"
                              disabled={isSubmitting}
                            >
                              <X className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                    <button
                      type="button"
                      onClick={addItemRow}
                      className="text-primary-blue hover:text-primary-blue-dark font-medium flex items-center gap-2"
                      disabled={isSubmitting}
                    >
                      <Plus className="w-4 h-4" />
                      Add Item
                    </button>
                  </div>
                  {errors.items && (
                    <p className="text-danger-red text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="w-4 h-4" />
                      {errors.items}
                    </p>
                  )}
                  <div className="mt-2 text-sm text-gray-600">
                    Total from items: {formatCurrency(calculateTotalFromItems())}
                  </div>
                </div>
              )}

              {/* Amount */}
              <div>
                <label htmlFor="amount" className="block text-sm font-semibold text-gray-700 mb-2">
                  Total Amount (₹) <span className="text-danger-red">*</span>
                </label>
                <input
                  id="amount"
                  name="amount"
                  type="text"
                  inputMode="numeric"
                  value={formData.amount}
                  onChange={(e) => {
                    const value = e.target.value.replace(/[^0-9.]/g, '');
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
                    <Receipt className="w-5 h-5" />
                    <span>Record Expense</span>
                  </>
                )}
              </button>
            </form>
          </div>
        )}

        {/* Expenses List */}
        {selectedCompanyId && (
          <div className="space-y-6">
            {Object.keys(expensesByMonth).length > 0 ? (
              Object.keys(expensesByMonth)
                .sort()
                .reverse()
                .map((month) => (
                  <div key={month} className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
                    <h3 className="text-xl font-bold text-text-primary mb-4">
                      {new Date(month + '-01').toLocaleDateString('en-IN', {
                        month: 'long',
                        year: 'numeric',
                      })}
                    </h3>
                    <div className="space-y-4">
                      {expensesByMonth[month].map((expense) => (
                        <div
                          key={expense.id}
                          className="p-4 bg-gray-50 rounded-lg border border-gray-200 hover:shadow-md transition-all"
                        >
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center gap-3 mb-2">
                                {expense.category === 'grocery' ? (
                                  <ShoppingCart className="w-5 h-5 text-primary-blue" />
                                ) : (
                                  <Receipt className="w-5 h-5 text-gray-400" />
                                )}
                                <span className="font-semibold text-gray-900">
                                  {expense.category.charAt(0).toUpperCase() +
                                    expense.category.slice(1)}
                                </span>
                                <span className="text-lg font-bold text-gray-900">
                                  {formatCurrency(expense.amount)}
                                </span>
                              </div>
                              <p className="text-gray-600 mb-2">{expense.description}</p>
                              {expense.items && expense.items.length > 0 && (
                                <div className="mt-2 space-y-1">
                                  {expense.items.map((item, idx) => (
                                    <p key={idx} className="text-sm text-gray-500">
                                      • {item.name} - {item.quantity} -{' '}
                                      {formatCurrency(item.price)}
                                    </p>
                                  ))}
                                </div>
                              )}
                              <p className="text-xs text-gray-500 mt-2">
                                {formatDateIndian(expense.date)}
                              </p>
                            </div>
                            <button
                              onClick={() => handleDelete(expense.id)}
                              className="p-2 hover:bg-danger-red/10 rounded-lg transition-all text-danger-red"
                              aria-label="Delete expense"
                            >
                              <Trash2 className="w-5 h-5" />
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                    <div className="mt-4 pt-4 border-t border-gray-200">
                      <p className="text-right font-bold text-lg text-gray-900">
                        Month Total: {formatCurrency(
                          expensesByMonth[month].reduce(
                            (sum, e) => sum + (e.amount || 0),
                            0
                          )
                        )}
                      </p>
                    </div>
                  </div>
                ))
            ) : (
              <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
                <Receipt className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-xl font-bold text-text-primary mb-2">No Expenses</h3>
                <p className="text-text-secondary">
                  No expenses recorded for this company yet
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
              Please select a company to view expenses
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default ExpenseTracker;

