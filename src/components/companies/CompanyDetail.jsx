import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import Tabs from '../common/Tabs.jsx';
import {
  ArrowLeft,
  Edit2,
  Building2,
  Users,
  Calendar,
  Wallet,
  TrendingUp,
  AlertCircle,
  Trash2,
} from 'lucide-react';
import { formatCurrency, calculateMonthlyProfit } from '../../utils/calculations.js';
import { getCurrentMonth, getMonthName, getPreviousMonth } from '../../utils/dateHelpers.js';
import MonthSelector from '../common/MonthSelector.jsx';

/**
 * Company Detail Component
 * Shows company details with budget breakdown, workers, and monthly tabs
 */
const CompanyDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    companies,
    workers,
    attendance,
    advances,
    expenses,
    loans,
    deleteCompany,
    isLoading,
  } = useData();

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const company = companies.find((c) => c.id === id);

  useEffect(() => {
    if (!isLoading && !company) {
      // Company not found, redirect after a moment
      setTimeout(() => {
        navigate('/companies');
      }, 2000);
    }
  }, [company, isLoading, navigate]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading company details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!company) {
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

  // Get company workers
  const companyWorkers = workers.filter((w) => w.companyId === company.id);
  const activeWorkers = companyWorkers.filter((w) => w.status === 'active');

  // Calculate profit for selected month
  const profitData = calculateMonthlyProfit(
    company.id,
    selectedMonth,
    company,
    workers,
    attendance,
    advances,
    expenses,
    loans
  );

  const handleEdit = () => {
    navigate(`/companies/${id}/edit`);
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    const result = await deleteCompany(id);
    if (result.success) {
      navigate('/companies');
    } else {
      alert(result.message || 'Failed to delete company');
      setShowDeleteConfirm(false);
    }
  };

  // Tab content components
  const BudgetOverviewTab = () => (
    <div className="space-y-6">
      {/* Budget Breakdown Card */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
        <h3 className="text-xl font-bold text-text-primary mb-6">Budget Breakdown - {getMonthName(selectedMonth)}</h3>

        <div className="space-y-4">
          <div className="flex justify-between items-center pb-3 border-b-2 border-gray-200">
            <span className="text-gray-600 font-medium">Total Monthly Budget</span>
            <span className="text-2xl font-bold text-primary-blue">
              {formatCurrency(profitData.budget)}
            </span>
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Munshi Salary</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(profitData.expenses.munshiSalary)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Labour Wages</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(profitData.expenses.labourWages)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Advances Given</span>
              <span className="text-lg font-semibold text-warning-orange">
                {formatCurrency(profitData.expenses.advances)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Grocery Expenses</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(profitData.expenses.grocery)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Loan EMI</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(profitData.expenses.loanEMI)}
              </span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-gray-600">Miscellaneous</span>
              <span className="text-lg font-semibold text-gray-900">
                {formatCurrency(profitData.expenses.misc)}
              </span>
            </div>

            <div className="pt-3 border-t-2 border-gray-200">
              <div className="flex justify-between items-center mb-2">
                <span className="text-gray-600 font-medium">Total Expenses</span>
                <span className="text-xl font-bold text-danger-red">
                  {formatCurrency(profitData.totalExpenses)}
                </span>
              </div>
            </div>

            <div className="pt-3 border-t-2 border-primary-blue">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold text-gray-900">Father's Earnings (Net Profit)</span>
                <span
                  className={`text-2xl font-bold ${
                    profitData.profit >= 0 ? 'text-success-green' : 'text-danger-red'
                  }`}
                >
                  {formatCurrency(profitData.profit)}
                </span>
              </div>
              <div className="mt-2 text-sm text-text-secondary">
                Profit Margin: {profitData.profitMargin.toFixed(2)}%
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Month Selector */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
        <MonthSelector
          value={selectedMonth}
          onChange={(e) => setSelectedMonth(e.target.value)}
          label="Select Month"
        />
      </div>
    </div>
  );

  const WorkersTab = () => (
    <div className="space-y-4">
      {activeWorkers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {activeWorkers.map((worker) => (
            <div
              key={worker.id}
              onClick={() => navigate(`/workers/${worker.id}`)}
              className="bg-white rounded-lg shadow-md border-2 border-gray-200 p-4 hover:shadow-lg transition-all cursor-pointer"
            >
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 bg-primary-blue rounded-full flex items-center justify-center text-white font-bold text-lg">
                  {worker.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1">
                  <h4 className="font-bold text-lg text-gray-900">{worker.name}</h4>
                  <p className="text-sm text-gray-600">{worker.role || 'Labour'}</p>
                </div>
              </div>
              <div className="text-sm text-gray-600">
                Monthly Wage: {formatCurrency(worker.monthlyWage || 0)}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
          <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-text-primary mb-2">No Workers Yet</h3>
          <p className="text-text-secondary mb-6">
            Add workers to this company to start tracking attendance and payments
          </p>
          <button
            onClick={() => navigate('/workers?companyId=' + id)}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2"
          >
            <Users className="w-5 h-5" />
            Add Workers
          </button>
        </div>
      )}
    </div>
  );

  const ExpensesTab = () => (
    <div className="space-y-4">
      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
        <h3 className="text-xl font-bold text-text-primary mb-4">Expense Summary</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Grocery Expenses</span>
            <span className="text-lg font-semibold">{formatCurrency(profitData.expenses.grocery)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Transport Expenses</span>
            <span className="text-lg font-semibold">{formatCurrency(profitData.expenses.transport)}</span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-gray-600">Miscellaneous</span>
            <span className="text-lg font-semibold">{formatCurrency(profitData.expenses.misc)}</span>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'budget', label: 'Budget Overview', content: <BudgetOverviewTab /> },
    { id: 'workers', label: 'Workers', content: <WorkersTab /> },
    { id: 'expenses', label: 'Expenses', content: <ExpensesTab /> },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/companies')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              aria-label="Go back"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-text-primary">{company.name}</h1>
              <p className="text-text-secondary">
                Contract: {company.contractHolder || 'N/A'}
              </p>
            </div>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleEdit}
              className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <Edit2 className="w-5 h-5" />
              Edit
            </button>
            <button
              onClick={handleDelete}
              className="bg-danger-red hover:bg-danger-light text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <Trash2 className="w-5 h-5" />
              Delete
            </button>
          </div>
        </div>

        {/* Company Info Card */}
        <div className="bg-gradient-to-r from-primary-blue to-primary-blue-dark rounded-xl shadow-lg p-6 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-blue-200 text-sm mb-1">Monthly Budget</p>
              <p className="text-2xl font-bold">{formatCurrency(company.monthlyBudget)}</p>
            </div>
            <div>
              <p className="text-blue-200 text-sm mb-1">Active Workers</p>
              <p className="text-2xl font-bold">{activeWorkers.length}</p>
            </div>
            <div>
              <p className="text-blue-200 text-sm mb-1">Status</p>
              <p className="text-2xl font-bold">
                {company.status === 'active' ? 'Active' : 'Inactive'}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <Tabs tabs={tabs} defaultTab="budget" />
        </div>

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
              <AlertCircle className="w-12 h-12 text-danger-red mx-auto mb-4" />
              <h3 className="text-xl font-bold text-text-primary text-center mb-2">
                Delete Company?
              </h3>
              <p className="text-text-secondary text-center mb-6">
                Are you sure you want to delete <strong>{company.name}</strong>? This action cannot be undone.
              </p>
              <div className="flex gap-3">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg transition-all"
                >
                  Cancel
                </button>
                <button
                  onClick={confirmDelete}
                  className="flex-1 bg-danger-red hover:bg-danger-light text-white font-semibold py-3 rounded-lg transition-all"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default CompanyDetail;

