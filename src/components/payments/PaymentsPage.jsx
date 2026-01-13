import { useNavigate } from 'react-router-dom';
import Layout from '../layout/Layout.jsx';
import {
  CreditCard,
  Calculator,
  ArrowRight,
  Wallet,
  TrendingUp,
} from 'lucide-react';

/**
 * Payments Page - Landing Page
 * Provides navigation to advance payments and salary calculation
 */
const PaymentsPage = () => {
  const navigate = useNavigate();

  const paymentOptions = [
    {
      title: 'Advance Payments',
      description: 'Record and manage advance payments to workers',
      icon: CreditCard,
      path: '/payments/advances',
      color: 'from-primary-blue to-primary-blue-dark',
      hoverColor: 'hover:from-primary-blue-dark hover:to-primary-blue',
    },
    {
      title: 'Salary Calculation',
      description: 'Calculate monthly salaries with advance deductions',
      icon: Calculator,
      path: '/payments/salary',
      color: 'from-success-green to-success-light',
      hoverColor: 'hover:from-success-light hover:to-success-green',
    },
  ];

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-text-primary mb-2">Payments</h1>
          <p className="text-text-secondary">
            Manage advance payments and salary calculations
          </p>
        </div>

        {/* Payment Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {paymentOptions.map((option) => {
            const Icon = option.icon;
            return (
              <button
                key={option.path}
                onClick={() => navigate(option.path)}
                className={`bg-gradient-to-r ${option.color} ${option.hoverColor} rounded-xl shadow-lg p-8 text-left text-white transition-all transform hover:scale-105 active:scale-95 hover:shadow-2xl group`}
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center group-hover:bg-white/30 transition-all">
                    <Icon className="w-8 h-8" />
                  </div>
                  <ArrowRight className="w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity" />
                </div>
                <h2 className="text-2xl font-bold mb-2">{option.title}</h2>
                <p className="text-white/90 text-base">{option.description}</p>
              </button>
            );
          })}
        </div>

        {/* Quick Stats */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <button
              onClick={() => navigate('/payments/advances')}
              className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border-2 border-gray-200 hover:border-primary-blue transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <Wallet className="w-6 h-6 text-primary-blue group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-semibold text-gray-900">Record Advance</p>
                  <p className="text-sm text-gray-600">Add new advance payment</p>
                </div>
              </div>
            </button>
            <button
              onClick={() => navigate('/payments/salary')}
              className="p-4 bg-gray-50 hover:bg-gray-100 rounded-lg border-2 border-gray-200 hover:border-success-green transition-all text-left group"
            >
              <div className="flex items-center gap-3">
                <TrendingUp className="w-6 h-6 text-success-green group-hover:scale-110 transition-transform" />
                <div>
                  <p className="font-semibold text-gray-900">Calculate Salary</p>
                  <p className="text-sm text-gray-600">View monthly salary breakdown</p>
                </div>
              </div>
            </button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default PaymentsPage;

