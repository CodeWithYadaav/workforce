import { useAuth } from '../../contexts/AuthContext.jsx';
import { useData } from '../../contexts/DataContext.jsx';
import { formatDateTime, getCurrentMonth, getMonthName, getPreviousMonth } from '../../utils/dateHelpers.js';
import { formatCurrency, calculateMonthlyProfit } from '../../utils/calculations.js';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import StatsCard from './StatsCard.jsx';
import {
  Building2,
  Users,
  Wallet,
  TrendingUp,
  CreditCard,
  AlertCircle,
  Plus,
  Calendar,
  DollarSign,
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';

/**
 * Dashboard Home Component
 * Beautiful landing page with stats, charts, and quick actions
 */
const DashboardHome = () => {
  const { fatherName, username } = useAuth();
  const {
    companies,
    workers,
    attendance,
    advances,
    expenses,
    loans,
    isLoading: dataLoading,
  } = useData();
  const [currentTime, setCurrentTime] = useState(new Date());
  const navigate = useNavigate();

  // Update time every second for live clock
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const displayName = username || fatherName || 'User';
  const currentMonth = getCurrentMonth();
  const monthName = getMonthName(currentMonth);

  // Calculate statistics
  const activeCompanies = companies.filter((c) => c.status === 'active').length;
  const activeWorkers = workers.filter((w) => w.status === 'active').length;
  const totalBudget = companies
    .filter((c) => c.status === 'active')
    .reduce((sum, c) => sum + (c.monthlyBudget || 0), 0);

  // Calculate total advances (pending)
  const totalAdvances = advances
    .filter((a) => a.status === 'pending')
    .reduce((sum, a) => sum + (a.amount || 0), 0);

  // Calculate net profit for current month
  const totalProfit = companies.reduce((sum, company) => {
    const profit = calculateMonthlyProfit(
      company.id,
      currentMonth,
      company,
      workers,
      attendance,
      advances,
      expenses,
      loans
    );
    return sum + (profit.profit || 0);
  }, 0);

  // Calculate profit for previous month for comparison
  const previousMonth = getPreviousMonth(currentMonth);
  const previousMonthProfit = companies.reduce((sum, company) => {
    const profit = calculateMonthlyProfit(
      company.id,
      previousMonth,
      company,
      workers,
      attendance,
      advances,
      expenses,
      loans
    );
    return sum + (profit.profit || 0);
  }, 0);

  // Calculate profit trend (last 6 months)
  const getProfitTrendData = () => {
    const months = [];
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const month = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      const profit = companies.reduce((sum, company) => {
        const p = calculateMonthlyProfit(
          company.id,
          month,
          company,
          workers,
          attendance,
          advances,
          expenses,
          loans
        );
        return sum + (p.profit || 0);
      }, 0);
      months.push({
        month: getMonthName(month),
        profit: Math.round(profit),
      });
    }
    return months;
  };

  // Calculate budget allocation data
  const getBudgetAllocationData = () => {
    const activeCompaniesList = companies.filter((c) => c.status === 'active');
    
    let totalWages = 0;
    let totalAdvances = 0;
    let totalExpenses = 0;
    let totalLoanEMI = 0;
    let totalBudget = 0;

    activeCompaniesList.forEach((company) => {
      totalBudget += company.monthlyBudget || 0;
      
      const companyWorkers = workers.filter((w) => w.companyId === company.id && w.status === 'active');
      companyWorkers.forEach((worker) => {
        totalWages += worker.monthlyWage || 0;
      });

      const monthAdvances = advances
        .filter((a) => a.companyId === company.id && (a.status === 'pending' || a.deductedFrom === currentMonth))
        .reduce((sum, a) => sum + (a.amount || 0), 0);
      totalAdvances += monthAdvances;

      const monthExpenses = expenses
        .filter((e) => e.companyId === company.id && e.date.startsWith(currentMonth))
        .reduce((sum, e) => sum + (e.amount || 0), 0);
      totalExpenses += monthExpenses;

      const monthLoans = loans
        .filter((l) => l.companyId === company.id && l.status === 'active')
        .reduce((sum, l) => sum + (l.emiAmount || 0), 0);
      totalLoanEMI += monthLoans;
    });

    const netProfit = totalBudget - totalWages - totalAdvances - totalExpenses - totalLoanEMI;

    return [
      { name: 'Wages', value: Math.round(totalWages), color: '#2563EB' },
      { name: 'Advances', value: Math.round(totalAdvances), color: '#EA580C' },
      { name: 'Expenses', value: Math.round(totalExpenses), color: '#F97316' },
      { name: 'Loan EMI', value: Math.round(totalLoanEMI), color: '#DC2626' },
      { name: 'Net Profit', value: Math.round(netProfit), color: '#059669' },
    ];
  };

  const profitTrendData = getProfitTrendData();
  const budgetData = getBudgetAllocationData();
  const profitChange = previousMonthProfit !== 0 
    ? ((totalProfit - previousMonthProfit) / Math.abs(previousMonthProfit)) * 100 
    : 0;

  // Calculate pending payments (simplified)
  const pendingPayments = totalAdvances;

  // Get current month attendance count
  const currentMonthAttendance = attendance.filter((a) => a.date.startsWith(currentMonth)).length;

  if (dataLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-secondary text-lg">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <div className="bg-gradient-to-r from-primary-blue via-primary-blue-light to-primary-blue-dark rounded-xl shadow-lg p-8 text-white relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white rounded-full -mr-32 -mt-32"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white rounded-full -ml-24 -mb-24"></div>
        </div>

        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 relative z-10">
          <div>
            <h2 className="text-3xl md:text-4xl font-bold mb-2">
              Welcome {displayName}
            </h2>
            <p className="text-blue-100 text-lg md:text-xl mb-1">
              {formatDateTime(currentTime)}
            </p>
            <p className="text-blue-200 text-sm md:text-base mt-2">
              Managing operations for <span className="font-semibold">{monthName}</span>
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="text-right bg-white/10 backdrop-blur-sm rounded-lg p-4 border border-white/20">
              <p className="text-blue-200 text-sm">Current Month</p>
              <p className="text-2xl md:text-3xl font-bold">{monthName}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <StatsCard
          title="Total Companies"
          value={activeCompanies}
          icon={Building2}
          iconColor="bg-primary-blue/10"
          trend={activeCompanies > 0 ? 'up' : null}
          trendValue={activeCompanies > 0 ? 'Active' : 'None'}
          isCurrency={false}
        />

        <StatsCard
          title="Active Workers"
          value={activeWorkers}
          icon={Users}
          iconColor="bg-success-green/10"
          trend={activeWorkers > 0 ? 'up' : null}
          trendValue={activeWorkers > 0 ? 'Working' : 'None'}
          isCurrency={false}
        />

        <StatsCard
          title="Monthly Budget"
          value={totalBudget}
          icon={Wallet}
          iconColor="bg-money-green/10"
          valueColor="text-money-green"
          isCurrency={true}
        />

        <StatsCard
          title="Net Profit This Month"
          value={totalProfit}
          icon={TrendingUp}
          iconColor={totalProfit >= 0 ? 'bg-success-green/10' : 'bg-danger-red/10'}
          valueColor={totalProfit >= 0 ? 'text-success-green' : 'text-danger-red'}
          trend={profitChange > 0 ? 'up' : profitChange < 0 ? 'down' : null}
          trendValue={
            profitChange !== 0
              ? `${profitChange > 0 ? '+' : ''}${profitChange.toFixed(1)}%`
              : '0%'
          }
          isCurrency={true}
        />

        <StatsCard
          title="Total Advances Given"
          value={totalAdvances}
          icon={CreditCard}
          iconColor="bg-warning-orange/10"
          valueColor="text-warning-orange"
          isCurrency={true}
        />

        <StatsCard
          title="Pending Payments"
          value={pendingPayments}
          icon={AlertCircle}
          iconColor="bg-danger-red/10"
          valueColor="text-danger-red"
          isCurrency={true}
        />
      </div>

      {/* Quick Actions Section */}
      <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-bold text-text-primary">Quick Actions</h3>
          <p className="text-sm text-text-secondary">Get things done faster</p>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/companies')}
            className="bg-gradient-to-r from-primary-blue to-primary-blue-dark hover:from-primary-blue-dark hover:to-primary-blue text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Company</span>
          </button>
          <button
            onClick={() => navigate('/workers')}
            className="bg-gradient-to-r from-success-green to-success-light hover:from-success-light hover:to-success-green text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <Plus className="w-5 h-5" />
            <span>Add Worker</span>
          </button>
          <button
            onClick={() => navigate('/attendance')}
            className="bg-gradient-to-r from-warning-orange to-warning-light hover:from-warning-light hover:to-warning-orange text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <Calendar className="w-5 h-5" />
            <span>Mark Attendance</span>
          </button>
          <button
            onClick={() => navigate('/payments')}
            className="bg-gradient-to-r from-money-green to-success-light hover:from-success-light hover:to-money-green text-white font-semibold py-4 px-6 rounded-lg transition-all transform hover:scale-105 active:scale-95 shadow-md hover:shadow-lg flex items-center justify-center gap-2"
          >
            <DollarSign className="w-5 h-5" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Monthly Profit Trend */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-text-primary">Monthly Profit Trend</h3>
            <span className="text-sm text-text-secondary bg-bg-tertiary px-3 py-1 rounded-full">
              Last 6 Months
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={profitTrendData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="month" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="profit" 
                stroke="#059669" 
                strokeWidth={3}
                dot={{ fill: '#059669', r: 5 }}
                activeDot={{ r: 7 }}
                name="Profit"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Budget Allocation */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xl font-bold text-text-primary">Budget Allocation</h3>
            <span className="text-sm text-text-secondary bg-bg-tertiary px-3 py-1 rounded-full">
              {monthName}
            </span>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={budgetData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
              >
                {budgetData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-2">
            {budgetData.map((item, index) => (
              <div key={index} className="flex items-center gap-2">
                <div 
                  className="w-4 h-4 rounded"
                  style={{ backgroundColor: item.color }}
                ></div>
                <div>
                  <p className="text-xs text-gray-600">{item.name}</p>
                  <p className="text-sm font-semibold text-gray-900">
                    {formatCurrency(item.value)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Company-wise Profit Breakdown */}
      {companies.filter((c) => c.status === 'active').length > 0 && (
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h3 className="text-xl font-bold text-text-primary mb-4">Company-wise Profit Breakdown</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart
              data={companies
                .filter((c) => c.status === 'active')
                .map((company) => {
                  const profit = calculateMonthlyProfit(
                    company.id,
                    currentMonth,
                    company,
                    workers,
                    attendance,
                    advances,
                    expenses,
                    loans
                  );
                  return {
                    name: company.name.length > 15 ? company.name.substring(0, 15) + '...' : company.name,
                    profit: Math.round(profit.profit || 0),
                    budget: company.monthlyBudget || 0,
                  };
                })}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
              <XAxis 
                dataKey="name" 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis 
                stroke="#6b7280"
                style={{ fontSize: '12px' }}
                tickFormatter={(value) => `₹${(value / 1000).toFixed(0)}k`}
              />
              <Tooltip 
                formatter={(value) => formatCurrency(value)}
                contentStyle={{ 
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                }}
              />
              <Legend />
              <Bar dataKey="profit" fill="#059669" name="Profit" radius={[8, 8, 0, 0]} />
              <Bar dataKey="budget" fill="#2563EB" name="Budget" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      {/* Recent Activity / Empty State */}
      {activeCompanies === 0 && (
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-8 text-center">
          <Building2 className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-text-primary mb-2">Get Started</h3>
          <p className="text-text-secondary mb-6">
            Start by adding your first company to begin managing operations
          </p>
          <button
            onClick={() => navigate('/companies')}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all inline-flex items-center gap-2"
          >
            <Plus className="w-5 h-5" />
            Add Your First Company
          </button>
        </div>
      )}
    </div>
  );
};

export default DashboardHome;
