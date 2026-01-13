import { useNavigate } from 'react-router-dom';
import { Edit2, Eye } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { calculateMonthlyProfit } from '../../utils/calculations.js';
import { getCurrentMonth } from '../../utils/dateHelpers.js';

/**
 * Company Card Component
 * Displays company information in a card format
 */
const CompanyCard = ({ company, workers = [], attendance = [], advances = [], expenses = [], loans = [] }) => {
  const navigate = useNavigate();
  const currentMonth = getCurrentMonth();

  // Get active workers count for this company
  const activeWorkersCount = workers.filter(
    (w) => w.companyId === company.id && w.status === 'active'
  ).length;

  // Calculate current month profit
  const profitData = calculateMonthlyProfit(
    company.id,
    currentMonth,
    company,
    workers,
    attendance,
    advances,
    expenses,
    loans
  );

  const handleViewDetails = () => {
    navigate(`/companies/${company.id}`);
  };

  const handleEdit = (e) => {
    e.stopPropagation();
    navigate(`/companies/${company.id}/edit`);
  };

  return (
    <div className="bg-gradient-to-br from-white to-gray-50 rounded-xl shadow-lg border-2 border-gray-200 overflow-hidden hover:shadow-2xl transition-all hover:-translate-y-2 cursor-pointer">
      {/* Company Header */}
      <div className="bg-gradient-to-r from-primary-blue to-primary-blue-dark p-6 text-white">
        <div className="flex justify-between items-start mb-3">
          <h3 className="text-2xl font-bold truncate pr-2">{company.name}</h3>
          <span
            className={`${
              company.status === 'active' ? 'bg-success-green' : 'bg-gray-500'
            } text-white text-xs font-bold px-3 py-1 rounded-full whitespace-nowrap flex-shrink-0`}
          >
            {company.status === 'active' ? 'Active' : 'Inactive'}
          </span>
        </div>
        <p className="text-blue-100 text-sm truncate">
          Contract: {company.contractHolder || 'N/A'}
        </p>
      </div>

      {/* Company Stats */}
      <div className="p-6 space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-gray-200">
          <span className="text-gray-600 text-sm font-medium">Monthly Budget</span>
          <span className="text-xl font-bold text-gray-900">
            {formatCurrency(company.monthlyBudget || 0)}
          </span>
        </div>

        <div className="flex justify-between items-center pb-3 border-b border-gray-200">
          <span className="text-gray-600 text-sm font-medium">Active Workers</span>
          <span className="text-xl font-bold text-gray-900">{activeWorkersCount}</span>
        </div>

        <div className="flex justify-between items-center">
          <span className="text-gray-600 text-sm font-medium">This Month Profit</span>
          <span
            className={`text-xl font-bold ${
              profitData.profit >= 0 ? 'text-success-green' : 'text-danger-red'
            }`}
          >
            {formatCurrency(profitData.profit)}
          </span>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="px-6 pb-6 flex gap-3">
        <button
          onClick={handleViewDetails}
          className="flex-1 bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 rounded-lg transition-all flex items-center justify-center gap-2"
        >
          <Eye className="w-5 h-5" />
          View Details
        </button>
        <button
          onClick={handleEdit}
          className="px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-all flex items-center justify-center"
          aria-label="Edit company"
        >
          <Edit2 className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default CompanyCard;

