import { useState } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  Download,
  FileText,
  TrendingUp,
  Building2,
  Users,
  Wallet,
  CreditCard,
  ShoppingCart,
  Calendar,
} from 'lucide-react';
import { formatCurrency, calculateMonthlyProfit } from '../../utils/calculations.js';
import { getCurrentMonth, getMonthName, getPreviousMonth } from '../../utils/dateHelpers.js';
import MonthSelector from '../common/MonthSelector.jsx';

/**
 * Monthly Reports Component
 * Comprehensive monthly reports with export functionality
 */
const MonthlyReports = () => {
  const {
    companies,
    workers,
    attendance,
    advances,
    expenses,
    loans,
    isLoading,
  } = useData();
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());

  const activeCompanies = companies.filter((c) => c.status === 'active');

  // Calculate comprehensive report data
  const getReportData = () => {
    const report = {
      month: selectedMonth,
      monthName: getMonthName(selectedMonth),
      companies: [],
      totals: {
        budget: 0,
        wages: 0,
        advances: 0,
        expenses: 0,
        loanEMI: 0,
        profit: 0,
      },
    };

    activeCompanies.forEach((company) => {
      const companyWorkers = workers.filter(
        (w) => w.companyId === company.id && w.status === 'active'
      );

      // Calculate wages
      const wages = companyWorkers.reduce(
        (sum, w) => sum + (w.monthlyWage || 0),
        0
      );

      // Calculate advances
      const monthAdvances = advances
        .filter(
          (a) =>
            a.companyId === company.id &&
            (a.status === 'pending' || a.deductedFrom === selectedMonth)
        )
        .reduce((sum, a) => sum + (a.amount || 0), 0);

      // Calculate expenses
      const monthExpenses = expenses
        .filter(
          (e) => e.companyId === company.id && e.date.startsWith(selectedMonth)
        )
        .reduce((sum, e) => sum + (e.amount || 0), 0);

      // Calculate loan EMI
      const monthLoanEMI = loans
        .filter((l) => l.companyId === company.id && l.status === 'active')
        .reduce((sum, l) => sum + (l.emiAmount || 0), 0);

      // Calculate profit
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

      const companyData = {
        name: company.name,
        budget: company.monthlyBudget || 0,
        wages,
        advances: monthAdvances,
        expenses: monthExpenses,
        loanEMI: monthLoanEMI,
        profit: profitData.profit || 0,
        workers: companyWorkers.length,
        munshiCount: companyWorkers.filter((w) => w.role === 'Munshi').length,
        labourCount: companyWorkers.filter((w) => w.role === 'Labour').length,
      };

      report.companies.push(companyData);

      // Update totals
      report.totals.budget += companyData.budget;
      report.totals.wages += companyData.wages;
      report.totals.advances += companyData.advances;
      report.totals.expenses += companyData.expenses;
      report.totals.loanEMI += companyData.loanEMI;
      report.totals.profit += companyData.profit;
    });

    return report;
  };

  const reportData = getReportData();
  const previousMonth = getPreviousMonth(selectedMonth);
  const previousReport = (() => {
    const prev = { ...reportData };
    prev.month = previousMonth;
    prev.monthName = getMonthName(previousMonth);
    prev.companies = activeCompanies.map((company) => {
      const profitData = calculateMonthlyProfit(
        company.id,
        previousMonth,
        company,
        workers,
        attendance,
        advances,
        expenses,
        loans
      );
      return { profit: profitData.profit || 0 };
    });
    prev.totals.profit = prev.companies.reduce((sum, c) => sum + c.profit, 0);
    return prev;
  })();

  const profitChange =
    previousReport.totals.profit !== 0
      ? ((reportData.totals.profit - previousReport.totals.profit) /
          Math.abs(previousReport.totals.profit)) *
        100
      : 0;

  // Export report as CSV
  const handleExportCSV = () => {
    const csvRows = [
      ['Monthly Report', reportData.monthName],
      [''],
      ['Company', 'Budget', 'Wages', 'Advances', 'Expenses', 'Loan EMI', 'Profit'],
      ...reportData.companies.map((c) => [
        c.name,
        c.budget,
        c.wages,
        c.advances,
        c.expenses,
        c.loanEMI,
        c.profit,
      ]),
      [''],
      ['Total', reportData.totals.budget, reportData.totals.wages, reportData.totals.advances, reportData.totals.expenses, reportData.totals.loanEMI, reportData.totals.profit],
    ];

    const csvContent = csvRows.map((row) => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monthly_report_${selectedMonth}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  // Export detailed report as text
  const handleExportDetailed = () => {
    let content = `MONTHLY REPORT - ${reportData.monthName}\n`;
    content += `Generated on: ${new Date().toLocaleDateString('en-IN')}\n`;
    content += '='.repeat(60) + '\n\n';

    reportData.companies.forEach((company) => {
      content += `Company: ${company.name}\n`;
      content += '-'.repeat(60) + '\n';
      content += `  Monthly Budget:     ${formatCurrency(company.budget)}\n`;
      content += `  Total Workers:       ${company.workers} (${company.munshiCount} Munshi, ${company.labourCount} Labour)\n`;
      content += `  Wages:               ${formatCurrency(company.wages)}\n`;
      content += `  Advances:            ${formatCurrency(company.advances)}\n`;
      content += `  Expenses:            ${formatCurrency(company.expenses)}\n`;
      content += `  Loan EMI:            ${formatCurrency(company.loanEMI)}\n`;
      content += `  Net Profit:          ${formatCurrency(company.profit)}\n`;
      content += `  Profit Margin:       ${company.budget > 0 ? ((company.profit / company.budget) * 100).toFixed(2) : 0}%\n`;
      content += '\n';
    });

    content += 'SUMMARY\n';
    content += '-'.repeat(60) + '\n';
    content += `Total Budget:          ${formatCurrency(reportData.totals.budget)}\n`;
    content += `Total Wages:           ${formatCurrency(reportData.totals.wages)}\n`;
    content += `Total Advances:       ${formatCurrency(reportData.totals.advances)}\n`;
    content += `Total Expenses:        ${formatCurrency(reportData.totals.expenses)}\n`;
    content += `Total Loan EMI:        ${formatCurrency(reportData.totals.loanEMI)}\n`;
    content += `Net Profit:            ${formatCurrency(reportData.totals.profit)}\n`;
    content += `Profit Margin:         ${reportData.totals.budget > 0 ? ((reportData.totals.profit / reportData.totals.budget) * 100).toFixed(2) : 0}%\n`;
    content += `Profit Change:         ${profitChange > 0 ? '+' : ''}${profitChange.toFixed(2)}% vs previous month\n`;

    const blob = new Blob([content], { type: 'text/plain' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `monthly_report_${selectedMonth}_detailed.txt`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading reports...</p>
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
            <h1 className="text-3xl font-bold text-text-primary mb-2">Monthly Reports</h1>
            <p className="text-text-secondary">
              Comprehensive financial reports and analytics
            </p>
          </div>
          <div className="flex gap-3">
            <button
              onClick={handleExportCSV}
              className="bg-success-green hover:bg-success-light text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <Download className="w-5 h-5" />
              Export CSV
            </button>
            <button
              onClick={handleExportDetailed}
              className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <FileText className="w-5 h-5" />
              Export Detailed
            </button>
          </div>
        </div>

        {/* Month Selector */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <MonthSelector
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            label="Select Month for Report"
          />
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-primary-blue/10 rounded-lg flex items-center justify-center">
                <Wallet className="w-6 h-6 text-primary-blue" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Budget</p>
                <p className="text-2xl font-bold text-gray-900">
                  {formatCurrency(reportData.totals.budget)}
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
                <p className="text-sm text-gray-600">Total Expenses</p>
                <p className="text-2xl font-bold text-warning-orange">
                  {formatCurrency(
                    reportData.totals.wages +
                      reportData.totals.advances +
                      reportData.totals.expenses +
                      reportData.totals.loanEMI
                  )}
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
                <p className="text-sm text-gray-600">Net Profit</p>
                <p className="text-2xl font-bold text-success-green">
                  {formatCurrency(reportData.totals.profit)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-12 h-12 bg-blue-500/10 rounded-lg flex items-center justify-center">
                <Calendar className="w-6 h-6 text-blue-500" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Profit Change</p>
                <p
                  className={`text-2xl font-bold ${
                    profitChange >= 0 ? 'text-success-green' : 'text-danger-red'
                  }`}
                >
                  {profitChange > 0 ? '+' : ''}
                  {profitChange.toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500">vs previous month</p>
              </div>
            </div>
          </div>
        </div>

        {/* Company-wise Breakdown */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h2 className="text-xl font-bold text-text-primary mb-6">
            Company-wise Breakdown - {reportData.monthName}
          </h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-gray-700">
                    Company
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Budget
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Wages
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Advances
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Expenses
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Loan EMI
                  </th>
                  <th className="px-6 py-4 text-right text-sm font-semibold text-gray-700">
                    Profit
                  </th>
                  <th className="px-6 py-4 text-center text-sm font-semibold text-gray-700">
                    Margin
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {reportData.companies.map((company, index) => {
                  const margin =
                    company.budget > 0
                      ? ((company.profit / company.budget) * 100).toFixed(1)
                      : '0.0';
                  return (
                    <tr key={index} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <Building2 className="w-5 h-5 text-primary-blue" />
                          <span className="font-medium text-gray-900">{company.name}</span>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {company.workers} workers ({company.munshiCount} Munshi,{' '}
                          {company.labourCount} Labour)
                        </p>
                      </td>
                      <td className="px-6 py-4 text-right font-semibold text-gray-900">
                        {formatCurrency(company.budget)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {formatCurrency(company.wages)}
                      </td>
                      <td className="px-6 py-4 text-right text-warning-orange">
                        {formatCurrency(company.advances)}
                      </td>
                      <td className="px-6 py-4 text-right text-gray-700">
                        {formatCurrency(company.expenses)}
                      </td>
                      <td className="px-6 py-4 text-right text-danger-red">
                        {formatCurrency(company.loanEMI)}
                      </td>
                      <td
                        className={`px-6 py-4 text-right font-bold text-lg ${
                          company.profit >= 0 ? 'text-success-green' : 'text-danger-red'
                        }`}
                      >
                        {formatCurrency(company.profit)}
                      </td>
                      <td className="px-6 py-4 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-medium ${
                            Number(margin) >= 0
                              ? 'bg-success-green/10 text-success-green'
                              : 'bg-danger-red/10 text-danger-red'
                          }`}
                        >
                          {margin}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              <tfoot className="bg-gray-50">
                <tr>
                  <td className="px-6 py-4 font-bold text-gray-900">Total</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">
                    {formatCurrency(reportData.totals.budget)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">
                    {formatCurrency(reportData.totals.wages)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-warning-orange">
                    {formatCurrency(reportData.totals.advances)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900">
                    {formatCurrency(reportData.totals.expenses)}
                  </td>
                  <td className="px-6 py-4 text-right font-bold text-danger-red">
                    {formatCurrency(reportData.totals.loanEMI)}
                  </td>
                  <td
                    className={`px-6 py-4 text-right font-bold text-xl ${
                      reportData.totals.profit >= 0
                        ? 'text-success-green'
                        : 'text-danger-red'
                    }`}
                  >
                    {formatCurrency(reportData.totals.profit)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    <span
                      className={`px-3 py-1 rounded-full text-sm font-bold ${
                        reportData.totals.profit >= 0
                          ? 'bg-success-green/10 text-success-green'
                          : 'bg-danger-red/10 text-danger-red'
                      }`}
                    >
                      {reportData.totals.budget > 0
                        ? (
                            (reportData.totals.profit / reportData.totals.budget) *
                            100
                          ).toFixed(1)
                        : 0}
                      %
                    </span>
                  </td>
                </tr>
              </tfoot>
            </table>
          </div>
        </div>

        {/* Expense Breakdown */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">Wages Breakdown</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Total Wages</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(reportData.totals.wages)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">% of Budget</span>
                <span className="font-semibold text-gray-900">
                  {reportData.totals.budget > 0
                    ? ((reportData.totals.wages / reportData.totals.budget) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">Other Expenses</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Advances</span>
                <span className="font-semibold text-warning-orange">
                  {formatCurrency(reportData.totals.advances)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Grocery & Misc</span>
                <span className="font-semibold text-gray-900">
                  {formatCurrency(reportData.totals.expenses)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Loan EMI</span>
                <span className="font-semibold text-danger-red">
                  {formatCurrency(reportData.totals.loanEMI)}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h3 className="text-lg font-bold text-text-primary mb-4">Profit Analysis</h3>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Net Profit</span>
                <span
                  className={`font-semibold ${
                    reportData.totals.profit >= 0
                      ? 'text-success-green'
                      : 'text-danger-red'
                  }`}
                >
                  {formatCurrency(reportData.totals.profit)}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Profit Margin</span>
                <span
                  className={`font-semibold ${
                    reportData.totals.profit >= 0
                      ? 'text-success-green'
                      : 'text-danger-red'
                  }`}
                >
                  {reportData.totals.budget > 0
                    ? ((reportData.totals.profit / reportData.totals.budget) * 100).toFixed(1)
                    : 0}
                  %
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600">Change vs Prev</span>
                <span
                  className={`font-semibold ${
                    profitChange >= 0 ? 'text-success-green' : 'text-danger-red'
                  }`}
                >
                  {profitChange > 0 ? '+' : ''}
                  {profitChange.toFixed(1)}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default MonthlyReports;

