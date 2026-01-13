import { useNavigate } from 'react-router-dom';
import { Phone, Wallet, Building2 } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { getAttendanceStats } from '../../utils/calculations.js';
import { getCurrentMonth } from '../../utils/dateHelpers.js';

/**
 * Worker Tile Component
 * Displays worker information in a card format
 */
const WorkerTile = ({ worker, company, attendance = [], advances = [] }) => {
  const navigate = useNavigate();
  const currentMonth = getCurrentMonth();

  // Get worker initials for avatar
  const getInitials = (name) => {
    if (!name) return 'W';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  // Calculate attendance stats
  const attendanceStats = getAttendanceStats(worker.id, currentMonth, attendance);

  const handleClick = () => {
    navigate(`/workers/${worker.id}`);
  };

  return (
    <div
      onClick={handleClick}
      className="bg-white rounded-xl shadow-md border-2 border-gray-200 overflow-hidden hover:shadow-xl transition-all hover:border-primary-blue cursor-pointer"
    >
      {/* Worker Header */}
      <div className="bg-gradient-to-r from-gray-700 to-gray-800 p-4">
        <div className="flex items-center gap-3">
          <div className="w-14 h-14 bg-primary-blue rounded-full flex items-center justify-center text-white font-bold text-xl flex-shrink-0">
            {getInitials(worker.name)}
          </div>
          <div className="flex-1 min-w-0">
            <h4 className="text-white font-bold text-lg truncate">{worker.name}</h4>
            <p className="text-gray-300 text-sm">
              {worker.role || 'Labour'} {company && `• ${company.name}`}
            </p>
          </div>
          <span
            className={`w-3 h-3 rounded-full flex-shrink-0 ${
              worker.status === 'active' ? 'bg-success-green' : 'bg-gray-500'
            }`}
          ></span>
        </div>
      </div>

      {/* Worker Info */}
      <div className="p-5 space-y-3">
        {worker.phoneNumber && (
          <div className="flex items-center gap-2 text-gray-700">
            <Phone className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <span className="text-base truncate">{worker.phoneNumber}</span>
          </div>
        )}

        <div className="flex items-center gap-2 text-gray-700">
          <Wallet className="w-5 h-5 text-gray-400 flex-shrink-0" />
          <span className="text-base">Monthly: {formatCurrency(worker.monthlyWage || 0)}</span>
        </div>

        {company && (
          <div className="flex items-center gap-2 text-gray-700">
            <Building2 className="w-5 h-5 text-gray-400 flex-shrink-0" />
            <span className="text-base truncate">{company.name}</span>
          </div>
        )}

        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3 pt-3 border-t border-gray-200">
          <div className="bg-green-50 rounded-lg p-3">
            <p className="text-xs text-gray-600 mb-1">This Month</p>
            <p className="text-lg font-bold text-green-700">
              {Math.round(attendanceStats.daysWorked)} Days
            </p>
          </div>
          <div className="bg-blue-50 rounded-lg p-3">
            <p className="text-xs text-gray-600 mb-1">Monthly Wage</p>
            <p className="text-lg font-bold text-blue-700">
              {formatCurrency(worker.monthlyWage || 0)}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerTile;

