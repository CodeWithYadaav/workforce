import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';

/**
 * Stats Card Component
 * Displays a metric with icon, value, and trend indicator
 */
const StatsCard = ({ title, value, icon: Icon, trend, trendValue, iconColor, valueColor, isCurrency = false }) => {
  const getTrendIcon = () => {
    if (trend === 'up') {
      return <TrendingUp className="w-4 h-4" />;
    } else if (trend === 'down') {
      return <TrendingDown className="w-4 h-4" />;
    }
    return <Minus className="w-4 h-4" />;
  };

  const getTrendColor = () => {
    if (trend === 'up') return 'text-success-green';
    if (trend === 'down') return 'text-danger-red';
    return 'text-text-secondary';
  };

  // Format value based on type - currency or count
  const displayValue = typeof value === 'number' 
    ? (isCurrency ? formatCurrency(value) : value.toLocaleString('en-IN'))
    : value;

  return (
    <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6 hover:shadow-xl transition-all hover:-translate-y-1">
      <div className="flex items-center justify-between mb-4">
        <div className={`w-12 h-12 ${iconColor || 'bg-primary-blue/10'} rounded-lg flex items-center justify-center`}>
          {Icon && <Icon className={`w-6 h-6 ${iconColor?.replace('bg-', 'text-').replace('/10', '') || 'text-primary-blue'}`} />}
        </div>
        {trend && (
          <span className={`text-sm font-medium ${getTrendColor()} bg-gray-100 px-3 py-1 rounded-full flex items-center gap-1`}>
            {getTrendIcon()}
            {trendValue}
          </span>
        )}
      </div>

      <h3 className="text-gray-600 text-sm font-medium mb-2">{title}</h3>
      <p className={`text-4xl font-bold ${valueColor || 'text-gray-900'} mb-2`}>
        {displayValue}
      </p>

      {trend && (
        <div className="flex items-center text-sm mt-2">
          <span className={`${getTrendColor()} font-semibold flex items-center gap-1`}>
            {getTrendIcon()}
            {trendValue}
          </span>
          <span className="text-gray-500 ml-2">vs last month</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;

