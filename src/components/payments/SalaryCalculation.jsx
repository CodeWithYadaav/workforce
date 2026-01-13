import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  Building2,
  Users,
  Wallet,
  Download,
  Calendar,
  TrendingUp,
  CreditCard,
} from 'lucide-react';
import { formatCurrency } from '../../utils/calculations.js';
import { getCurrentMonth, getMonthName } from '../../utils/dateHelpers.js';
import MonthSelector from '../common/MonthSelector.jsx';

/**
 * Salary Calculation Component
 * Calculate and view monthly salaries for workers
 */
const SalaryCalculation = () => {
  const { companies, workers, attendance, advances, isLoading } = useData();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  // Get company workers
  const companyWorkers = selectedCompanyId
    ? workers.filter((w) => w.companyId === selectedCompanyId && w.status === 'active')
    : [];

  // Calculate salary for each worker
  const calculateWorkerSalary = (worker) => {
    const monthlyWage = worker.monthlyWage || 0;
    
    // Get advances for the month
    const monthAdvances = advances
      .filter(
        (advance) =>
          advance.workerId === worker.id &&
          (advance.status === 'pending' || advance.deductedFrom === selectedMonth)
      )
      .reduce((sum, advance) => {
        if (advance.status === 'deducted' && advance.deductedFrom === selectedMonth) {
          return sum + (advance.amount || 0);
        } else if (advance.status === 'pending') {
          return sum + (advance.amount || 0);
        }
        return sum;
      }, 0);

    // Get attendance stats
    const monthAttendance = attendance.filter(
      (a) => a.workerId === worker.id && a.date.startsWith(selectedMonth)
    );
    const present = monthAttendance.filter((a) => a.status === 'present').length;
    const absent = monthAttendance.filter((a) => a.status === 'absent').length;
    const halfDay = monthAttendance.filter((a) => a.status === 'halfday').length;

    const netSalary = Math.max(0, monthlyWage - monthAdvances);

    return {
      worker,
      monthlyWage,
      advances: monthAdvances,
      netSalary,
      attendance: {
        present,
        absent,
        halfDay,
        total: monthAttendance.length,
      },
    };
  };

  const salaryData = companyWorkers.map(calculateWorkerSalary);
  const totalWages = salaryData.reduce((sum, s) => sum + s.monthlyWage, 0);
  const totalAdvances = salaryData.reduce((sum, s) => sum + s.advances, 0);
  const totalNetSalary = salaryData.reduce((sum, s) => sum + s.netSalary, 0);

  const handleExportSalary = () => {
    if (!selectedCompanyId || salaryData.length === 0) return;

    const company = companies.find((c) => c.id === selectedCompanyId);
    const csvContent = [
      ['Worker Name', 'Monthly Wage', 'Advances', 'Net Salary', 'Present Days', 'Absent Days'],
      ...salaryData.map((s) => [
        s.worker.name,
        s.monthlyWage,
        s.advances,
        s.netSalary,
        s.attendance.present,
        s.attendance.absent,
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `salary_${company?.name}_${selectedMonth}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading salary data...</p>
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
            <h1 className="text-3xl font-bold text-text-primary mb-2">Salary Calculation</h1>
            <p className="text-text-secondary">
              Calculate monthly salaries for workers
            </p>
          </div>
          {selectedCompanyId && salaryData.length > 0 && (
            <button
              onClick={handleExportSalary}
              className="bg-success-green hover:bg-success-light text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <Download className="w-5 h-5" />
              Export Salary Sheet
            </button>
          )}
        </div>

        {/* Company and Month Selection */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Company Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Company
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={selectedCompanyId}
                  onChange={(e) => setSelectedCompanyId(e.target.value)}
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

            {/* Month Selection */}
            <div>
              <MonthSelector
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                label="Select Month"
              />
            </div>
          </div>
        </div>

        {/* Summary Cards */}
        {selectedCompanyId && salaryData.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-primary-blue/10 rounded-lg flex items-center justify-center">
                  <Wallet className="w-6 h-6 text-primary-blue" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Wages</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {formatCurrency(totalWages)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-warning-orange/10 rounded-lg flex items-center justify-center">
                  <CreditCard className="w-6 h-6 text-warning-orange" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Total Advances</p>
                  <p className="text-2xl font-bold text-warning-orange">
                    {formatCurrency(totalAdvances)}
                  </p>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 bg-success-green/10 rounded-lg flex items-center justify-center">
                  <TrendingUp className="w-6 h-6 text-success-green" />
                </div>
                <div>
                  <p className="text-sm text-gray-600">Net Payable</p>
                  <p className="text-2xl font-bold text-success-green">
                    {formatCurrency(totalNetSalary)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Salary Table */}
        {selectedCompanyId ? (
          salaryData.length > 0 ? (
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 overflow-hidden">
              <div className="p-6 border-b border-gray-200">
                <h2 className="text-xl font-bold text-text-primary">
                  Salary Breakdown - {getMonthName(selectedMonth)}
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Worker Name
                      </th>
                      <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                        Role
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                        Monthly Wage
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                        Advances
                      </th>
                      <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                        Net Salary
                      </th>
                      <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                        Attendance
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {salaryData.map((data) => (
                      <tr key={data.worker.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary-blue rounded-full flex items-center justify-center text-white font-bold">
                              {data.worker.name.charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-gray-900">{data.worker.name}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-600">
                          {data.worker.role || 'Labour'}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-gray-900">
                          {formatCurrency(data.monthlyWage)}
                        </td>
                        <td className="px-6 py-4 text-right font-semibold text-warning-orange">
                          {formatCurrency(data.advances)}
                        </td>
                        <td className="px-6 py-4 text-right font-bold text-success-green text-lg">
                          {formatCurrency(data.netSalary)}
                        </td>
                        <td className="px-6 py-4 text-center">
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-xs bg-green-100 text-green-700 px-2 py-1 rounded">
                              P: {data.attendance.present}
                            </span>
                            <span className="text-xs bg-red-100 text-red-700 px-2 py-1 rounded">
                              A: {data.attendance.absent}
                            </span>
                            {data.attendance.halfDay > 0 && (
                              <span className="text-xs bg-yellow-100 text-yellow-700 px-2 py-1 rounded">
                                H: {data.attendance.halfDay}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot className="bg-gray-50">
                    <tr>
                      <td colSpan={2} className="px-6 py-4 font-bold text-gray-900">
                        Total
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-gray-900">
                        {formatCurrency(totalWages)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-warning-orange">
                        {formatCurrency(totalAdvances)}
                      </td>
                      <td className="px-6 py-4 text-right font-bold text-success-green text-lg">
                        {formatCurrency(totalNetSalary)}
                      </td>
                      <td></td>
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-text-primary mb-2">No Workers Found</h3>
              <p className="text-text-secondary">
                This company has no active workers
              </p>
            </div>
          )
        ) : (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">Select Company</h3>
            <p className="text-text-secondary">
              Please select a company to view salary calculations
            </p>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default SalaryCalculation;

