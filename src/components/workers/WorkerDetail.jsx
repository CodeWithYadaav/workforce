import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import {
  ArrowLeft,
  Edit2,
  Phone,
  Wallet,
  Building2,
  Calendar,
  TrendingUp,
  AlertCircle,
  Trash2,
  CreditCard,
} from 'lucide-react';
import { formatCurrency, calculateMonthlySalary, getAttendanceStats } from '../../utils/calculations.js';
import { getCurrentMonth, getMonthName, getDatesInMonth, formatDate, getDayName } from '../../utils/dateHelpers.js';
import MonthSelector from '../common/MonthSelector.jsx';
import Tabs from '../common/Tabs.jsx';

/**
 * Worker Detail Component
 * Shows worker details with attendance calendar, salary calculation, and advance history
 */
const WorkerDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const {
    companies,
    workers,
    attendance,
    advances,
    deleteWorker,
    loadAttendance,
    isLoading,
  } = useData();

  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  const worker = workers.find((w) => w.id === id);
  const company = worker ? companies.find((c) => c.id === worker.companyId) : null;

  useEffect(() => {
    if (!isLoading && !worker) {
      setTimeout(() => {
        navigate('/workers');
      }, 2000);
    }
  }, [worker, isLoading, navigate]);

  // Load attendance when worker or month changes
  useEffect(() => {
    if (worker?.id && selectedMonth && loadAttendance) {
      loadAttendance(worker.id, selectedMonth);
    }
  }, [worker?.id, selectedMonth, loadAttendance]);

  // Load attendance when worker or month changes
  useEffect(() => {
    if (worker?.id && selectedMonth && loadAttendance) {
      loadAttendance(worker.id, selectedMonth);
    }
  }, [worker?.id, selectedMonth, loadAttendance]);

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading worker details...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (!worker) {
    return (
      <Layout>
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-8 text-center">
          <AlertCircle className="w-16 h-16 text-danger-red mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-text-primary mb-2">Worker Not Found</h2>
          <p className="text-text-secondary mb-6">
            The worker you're looking for doesn't exist.
          </p>
          <button
            onClick={() => navigate('/workers')}
            className="bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 px-6 rounded-lg transition-all"
          >
            Back to Workers
          </button>
        </div>
      </Layout>
    );
  }

  // Get worker initials
  const getInitials = (name) => {
    if (!name) return 'W';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  // Get attendance for selected month (must be defined before salary calculation)
  const monthAttendance = attendance.filter(
    (a) => a.workerId === worker.id && a.date.startsWith(selectedMonth)
  );

  // Calculate salary for selected month based on attendance
  const monthlyWage = worker.monthlyWage || 0;
  const workingDaysPerMonth = 30; // Default working days per month
  
  // Calculate days worked (present = 1 day, halfday = 0.5 day)
  const presentDays = monthAttendance.filter((a) => a.status === 'present').length;
  const halfDays = monthAttendance.filter((a) => a.status === 'halfday').length;
  const daysWorked = presentDays + (halfDays * 0.5);
  
  // Calculate daily wage
  const dailyWage = monthlyWage / workingDaysPerMonth;
  
  // Calculate earned wages based on attendance
  const earnedWages = daysWorked * dailyWage;
  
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
  
  // Net amount = earned wages - advances
  const netAmount = Math.max(0, earnedWages - monthAdvances);
  
  const salaryData = {
    monthlyWage,
    dailyWage,
    daysWorked,
    earnedWages,
    advances: monthAdvances,
    netAmount,
    presentDays,
    halfDays,
  };
  
  const attendanceStats = getAttendanceStats(worker.id, selectedMonth, attendance);
  
  // Get advances list for the month
  const monthAdvancesList = advances.filter(
    (advance) =>
      advance.workerId === worker.id &&
      (advance.status === 'pending' || advance.deductedFrom === selectedMonth)
  );

  // Get advances for worker
  const workerAdvances = advances.filter((a) => a.workerId === worker.id);

  // Get dates in selected month
  const datesInMonth = getDatesInMonth(selectedMonth);
  
  // Get first day of month to calculate offset for proper calendar alignment
  const firstDayOfMonth = datesInMonth.length > 0 ? datesInMonth[0] : new Date();
  const firstDayOfWeek = firstDayOfMonth.getDay(); // 0 = Sunday, 1 = Monday, etc.
  
  // Create array with empty cells for days before the first day of the month
  const calendarDays = [];
  for (let i = 0; i < firstDayOfWeek; i++) {
    calendarDays.push(null); // Empty cell
  }
  // Add all dates in the month
  datesInMonth.forEach(date => calendarDays.push(date));

  // Get attendance status for a date
  const getAttendanceForDate = (date) => {
    if (!date) return null;
    const dateStr = formatDate(date);
    return monthAttendance.find((a) => a.date === dateStr);
  };

  const handleEdit = () => {
    navigate(`/workers/${id}/edit`);
  };

  const handleDelete = () => {
    setShowDeleteConfirm(true);
  };

  const confirmDelete = async () => {
    const result = await deleteWorker(id);
    if (result.success) {
      navigate('/workers');
    } else {
      alert(result.message || 'Failed to delete worker');
      setShowDeleteConfirm(false);
    }
  };

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center gap-4">
            <button
              onClick={() => navigate('/workers')}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all"
              aria-label="Go back"
            >
              <ArrowLeft className="w-6 h-6 text-gray-600" />
            </button>
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-primary-blue rounded-full flex items-center justify-center text-white font-bold text-2xl">
                {getInitials(worker.name)}
              </div>
              <div>
                <h1 className="text-3xl font-bold text-text-primary">{worker.name}</h1>
                <p className="text-text-secondary">
                  {worker.role || 'Labour'} {company && `• ${company.name}`}
                </p>
              </div>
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

        {/* Worker Info Card */}
        <div className="bg-gradient-to-r from-primary-blue to-primary-blue-dark rounded-xl shadow-lg p-6 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <p className="text-blue-200 text-sm mb-1">Monthly Wage</p>
              <p className="text-2xl font-bold">{formatCurrency(worker.monthlyWage || 0)}</p>
            </div>
            <div>
              <p className="text-blue-200 text-sm mb-1">Status</p>
              <p className="text-2xl font-bold">
                {worker.status === 'active' ? 'Active' : 'Inactive'}
              </p>
            </div>
            <div>
              <p className="text-blue-200 text-sm mb-1">Join Date</p>
              <p className="text-2xl font-bold">
                {worker.joinDate ? new Date(worker.joinDate).toLocaleDateString('en-IN') : 'N/A'}
              </p>
            </div>
          </div>
        </div>

        {/* Personal Information */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h2 className="text-xl font-bold text-text-primary mb-4">Personal Information</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {worker.phoneNumber && (
              <div className="flex items-center gap-3">
                <Phone className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Phone Number</p>
                  <p className="text-base font-medium text-gray-900">{worker.phoneNumber}</p>
                </div>
              </div>
            )}
            {company && (
              <div className="flex items-center gap-3">
                <Building2 className="w-5 h-5 text-gray-400" />
                <div>
                  <p className="text-sm text-gray-600">Company</p>
                  <p className="text-base font-medium text-gray-900">{company.name}</p>
                </div>
              </div>
            )}
            {worker.bankDetails?.accountNumber && (
              <div>
                <p className="text-sm text-gray-600">Bank Account</p>
                <p className="text-base font-medium text-gray-900">
                  {worker.bankDetails.accountNumber}
                </p>
                {worker.bankDetails.bankName && (
                  <p className="text-sm text-gray-500">{worker.bankDetails.bankName}</p>
                )}
              </div>
            )}
            {worker.upiId && (
              <div>
                <p className="text-sm text-gray-600">UPI ID</p>
                <p className="text-base font-medium text-gray-900">{worker.upiId}</p>
              </div>
            )}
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

        {/* Attendance Calendar */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h2 className="text-xl font-bold text-text-primary mb-6">
            Attendance Calendar - {getMonthName(selectedMonth)}
          </h2>

          {/* Attendance Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-green-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-success-green">{attendanceStats.present}</p>
              <p className="text-sm text-gray-600">Present</p>
            </div>
            <div className="bg-red-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-danger-red">{attendanceStats.absent}</p>
              <p className="text-sm text-gray-600">Absent</p>
            </div>
            <div className="bg-yellow-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-warning-orange">{attendanceStats.halfDay}</p>
              <p className="text-sm text-gray-600">Half Day</p>
            </div>
            <div className="bg-blue-50 rounded-lg p-4 text-center">
              <p className="text-2xl font-bold text-primary-blue">
                {Math.round(attendanceStats.daysWorked)}
              </p>
              <p className="text-sm text-gray-600">Days Worked</p>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-2">
            {/* Day Headers */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center font-semibold text-gray-700 py-2 text-sm">
                {day}
              </div>
            ))}

            {/* Date Cells */}
            {calendarDays.map((date, index) => {
              if (!date) {
                // Empty cell for days before the first day of the month
                return (
                  <div
                    key={`empty-${index}`}
                    className="aspect-square min-h-[60px]"
                  />
                );
              }

              const dateStr = formatDate(date);
              const attendanceRecord = getAttendanceForDate(date);
              const isToday = dateStr === formatDate(new Date());
              const dayName = getDayName(date);

              // Get status color
              let bgColor = 'bg-gray-50';
              let borderColor = 'border-gray-200';
              let textColor = 'text-gray-600';
              let statusLabel = '';

              if (attendanceRecord) {
                switch (attendanceRecord.status) {
                  case 'present':
                    bgColor = 'bg-green-100';
                    borderColor = 'border-green-500';
                    textColor = 'text-green-900';
                    statusLabel = 'P';
                    break;
                  case 'absent':
                    bgColor = 'bg-red-100';
                    borderColor = 'border-red-500';
                    textColor = 'text-red-900';
                    statusLabel = 'A';
                    break;
                  case 'halfday':
                    bgColor = 'bg-yellow-100';
                    borderColor = 'border-yellow-500';
                    textColor = 'text-yellow-900';
                    statusLabel = 'H';
                    break;
                  case 'weekoff':
                    bgColor = 'bg-blue-100';
                    borderColor = 'border-blue-500';
                    textColor = 'text-blue-900';
                    statusLabel = 'W';
                    break;
                }
              }

              return (
                <div
                  key={dateStr}
                  className={`aspect-square ${bgColor} ${borderColor} border-2 rounded-lg flex flex-col items-center justify-center p-2 transition-all ${
                    isToday ? 'ring-2 ring-primary-blue ring-offset-2' : ''
                  }`}
                >
                  <span className={`text-lg font-bold ${textColor}`}>
                    {date.getDate()}
                  </span>
                  {statusLabel && (
                    <span className={`text-xs font-semibold ${textColor}`}>
                      {statusLabel}
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Legend */}
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-200">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-green-500 rounded"></div>
              <span className="text-sm text-gray-700">Present</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-red-500 rounded"></div>
              <span className="text-sm text-gray-700">Absent</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-yellow-500 rounded"></div>
              <span className="text-sm text-gray-700">Half Day</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 bg-blue-500 rounded"></div>
              <span className="text-sm text-gray-700">Week Off</span>
            </div>
          </div>
        </div>

        {/* Salary Calculation */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <h2 className="text-xl font-bold text-text-primary mb-6">
            Salary Calculation - {getMonthName(selectedMonth)}
          </h2>

          <Tabs
            tabs={[
              {
                id: 'wages',
                label: 'Monthly Wages',
              },
              {
                id: 'advances',
                label: 'Advances',
              },
              {
                id: 'net',
                label: 'Net Amount',
              },
            ]}
            defaultTab="wages"
          >
            {(activeTab) => (
              <div className="space-y-4">
                {activeTab === 'wages' && (
                  <div className="space-y-4">
                    <div className="bg-blue-50 rounded-lg p-6 border-2 border-blue-200">
                      <div className="flex justify-between items-center mb-4">
                        <span className="text-gray-700 font-semibold">Monthly Wage</span>
                        <span className="text-2xl font-bold text-primary-blue">
                          {formatCurrency(salaryData.monthlyWage)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm text-gray-600">Daily Wage (₹{salaryData.monthlyWage} ÷ {workingDaysPerMonth} days)</span>
                        <span className="text-lg font-semibold text-gray-900">
                          {formatCurrency(salaryData.dailyWage)}
                        </span>
                      </div>
                      <div className="flex justify-between items-center pt-4 border-t border-blue-200">
                        <span className="text-sm text-gray-600">Days Worked</span>
                        <span className="text-lg font-semibold text-gray-900">
                          {salaryData.presentDays} full days + {salaryData.halfDays} half days = {salaryData.daysWorked.toFixed(1)} days
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {activeTab === 'advances' && (
                  <div className="space-y-4">
                    {monthAdvancesList.length > 0 ? (
                      <>
                        <div className="bg-yellow-50 rounded-lg p-6 border-2 border-yellow-200">
                          <div className="flex justify-between items-center mb-4">
                            <span className="text-gray-700 font-semibold">Total Advances</span>
                            <span className="text-2xl font-bold text-warning-orange">
                              {formatCurrency(salaryData.advances)}
                            </span>
                          </div>
                        </div>
                        <div className="space-y-3">
                          {monthAdvancesList.map((advance) => (
                            <div
                              key={advance.id}
                              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                            >
                              <div className="flex-1">
                                <div className="flex items-center gap-2 mb-1">
                                  <CreditCard className="w-5 h-5 text-warning-orange" />
                                  <span className="font-semibold text-gray-900">
                                    {formatCurrency(advance.amount)}
                                  </span>
                                  <span
                                    className={`px-2 py-1 rounded-full text-xs font-medium ${
                                      advance.status === 'deducted'
                                        ? 'bg-success-green/10 text-success-green'
                                        : 'bg-warning-orange/10 text-warning-orange'
                                    }`}
                                  >
                                    {advance.status === 'deducted' ? 'Deducted' : 'Pending'}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-600">{advance.reason}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  Date: {new Date(advance.date).toLocaleDateString('en-IN')}
                                  {advance.deductedFrom &&
                                    ` • Deducted from: ${getMonthName(advance.deductedFrom)}`}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </>
                    ) : (
                      <div className="bg-gray-50 rounded-lg p-8 text-center border-2 border-gray-200">
                        <CreditCard className="w-12 h-12 text-gray-300 mx-auto mb-3" />
                        <p className="text-gray-600 font-medium">No advances taken this month</p>
                      </div>
                    )}
                  </div>
                )}

                {activeTab === 'net' && (
                  <div className="space-y-4">
                    <div className="bg-green-50 rounded-lg p-6 border-2 border-green-200">
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <span className="text-gray-700 font-semibold">Earned Wages</span>
                          <span className="text-xl font-bold text-gray-900">
                            {formatCurrency(salaryData.earnedWages)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-green-200">
                          <span className="text-gray-700 font-semibold">Advances Deducted</span>
                          <span className="text-xl font-bold text-warning-orange">
                            - {formatCurrency(salaryData.advances)}
                          </span>
                        </div>
                        <div className="flex justify-between items-center pt-4 border-t-2 border-green-300">
                          <span className="text-xl font-bold text-gray-900">Net Payable Amount</span>
                          <span className="text-3xl font-bold text-success-green">
                            {formatCurrency(salaryData.netAmount)}
                          </span>
                        </div>
                      </div>
                      <div className="mt-4 pt-4 border-t border-green-200">
                        <p className="text-sm text-gray-600">
                          Calculation: {salaryData.daysWorked.toFixed(1)} days × ₹{salaryData.dailyWage.toFixed(2)} = ₹{salaryData.earnedWages.toFixed(2)} - ₹{salaryData.advances.toFixed(2)} (advances) = ₹{salaryData.netAmount.toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Tabs>
        </div>

        {/* Advance History */}
        {workerAdvances.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h2 className="text-xl font-bold text-text-primary mb-4">Advance Payment History</h2>
            <div className="space-y-3">
              {workerAdvances.map((advance) => (
                <div
                  key={advance.id}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border border-gray-200"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <CreditCard className="w-5 h-5 text-warning-orange" />
                      <span className="font-semibold text-gray-900">
                        {formatCurrency(advance.amount)}
                      </span>
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          advance.status === 'deducted'
                            ? 'bg-success-green/10 text-success-green'
                            : 'bg-warning-orange/10 text-warning-orange'
                        }`}
                      >
                        {advance.status === 'deducted' ? 'Deducted' : 'Pending'}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600">{advance.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      Date: {new Date(advance.date).toLocaleDateString('en-IN')}
                      {advance.deductedFrom &&
                        ` • Deducted from: ${getMonthName(advance.deductedFrom)}`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md w-full">
              <AlertCircle className="w-12 h-12 text-danger-red mx-auto mb-4" />
              <h3 className="text-xl font-bold text-text-primary text-center mb-2">
                Delete Worker?
              </h3>
              <p className="text-text-secondary text-center mb-6">
                Are you sure you want to delete <strong>{worker.name}</strong>? This action cannot be undone.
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

export default WorkerDetail;

