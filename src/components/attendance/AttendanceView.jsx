import { useState, useEffect } from 'react';
import { useData } from '../../contexts/DataContext.jsx';
import Layout from '../layout/Layout.jsx';
import AttendanceCalendar from './AttendanceCalendar.jsx';
import MarkAttendance from './MarkAttendance.jsx';
import {
  Building2,
  Users,
  Calendar,
  CheckCircle2,
  X,
  Clock,
  Download,
  CheckSquare,
  XSquare,
} from 'lucide-react';
import { getCurrentMonth, getMonthName, formatDate } from '../../utils/dateHelpers.js';
import { getAttendanceStats } from '../../utils/calculations.js';
import MonthSelector from '../common/MonthSelector.jsx';

/**
 * Attendance View Component
 * Main attendance management interface with company selection and calendar
 */
const AttendanceView = () => {
  const { companies, workers, attendance, markAttendance, loadAttendance, isLoading } = useData();
  const [selectedCompanyId, setSelectedCompanyId] = useState('');
  const [selectedWorkerId, setSelectedWorkerId] = useState('');
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth());
  const [selectedDate, setSelectedDate] = useState(null);
  const [showMarkModal, setShowMarkModal] = useState(false);
  const [bulkMode, setBulkMode] = useState(false);
  const [bulkStatus, setBulkStatus] = useState('present');

  // Get company workers
  const companyWorkers = selectedCompanyId
    ? workers.filter((w) => w.companyId === selectedCompanyId && w.status === 'active')
    : [];

  // Get selected worker
  const selectedWorker = workers.find((w) => w.id === selectedWorkerId);

  // Get attendance for selected worker and month
  const workerAttendance = attendance.filter(
    (a) => a.workerId === selectedWorkerId && a.date.startsWith(selectedMonth)
  );

  // Auto-select first worker when company changes
  useEffect(() => {
    if (selectedCompanyId && companyWorkers.length > 0 && !selectedWorkerId) {
      setSelectedWorkerId(companyWorkers[0].id);
    }
  }, [selectedCompanyId, companyWorkers, selectedWorkerId]);

  // Load attendance when worker or month changes
  useEffect(() => {
    if (selectedWorkerId && selectedMonth && loadAttendance) {
      loadAttendance(selectedWorkerId, selectedMonth);
    }
  }, [selectedWorkerId, selectedMonth, loadAttendance]);

  const handleDateClick = (date) => {
    setSelectedDate(date);
    setShowMarkModal(true);
  };

  const handleSaveAttendance = async (attendanceData) => {
    const result = await markAttendance({
      ...attendanceData,
      companyId: selectedCompanyId,
    });

    if (result.success) {
      // Reload attendance after marking
      if (loadAttendance && selectedWorkerId && selectedMonth) {
        await loadAttendance(selectedWorkerId, selectedMonth);
      }
      setShowMarkModal(false);
      setSelectedDate(null);
    } else {
      alert(result.message || 'Failed to mark attendance');
    }
  };

  const handleBulkMark = async (status) => {
    if (!selectedCompanyId || !selectedDate) return;

    const dateStr = selectedDate ? formatDate(selectedDate) : formatDate(new Date());
    const workersToMark = bulkMode ? companyWorkers : [selectedWorker].filter(Boolean);

    let successCount = 0;
    let failCount = 0;

    for (const worker of workersToMark) {
      const result = await markAttendance({
        workerId: worker.id,
        companyId: selectedCompanyId,
        date: dateStr,
        status: status,
      });

      if (result.success) {
        successCount++;
      } else {
        failCount++;
      }
    }

    alert(
      `Bulk marking completed!\nSuccess: ${successCount}\nFailed: ${failCount}`
    );
    setBulkMode(false);
  };

  // Calculate attendance summary
  const getAttendanceSummary = () => {
    if (!selectedWorkerId) return null;

    const stats = getAttendanceStats(selectedWorkerId, selectedMonth, attendance);
    return stats;
  };

  const summary = getAttendanceSummary();

  // Export attendance report
  const handleExportReport = () => {
    if (!selectedWorkerId || !selectedWorker) return;

    const monthAttendance = attendance.filter(
      (a) => a.workerId === selectedWorkerId && a.date.startsWith(selectedMonth)
    );

    const csvContent = [
      ['Worker Name', 'Date', 'Status'],
      ...monthAttendance.map((a) => [
        selectedWorker.name,
        a.date,
        a.status.toUpperCase(),
      ]),
    ]
      .map((row) => row.join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${selectedWorker.name}_${selectedMonth}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <Layout>
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="w-16 h-16 border-4 border-primary-blue border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-text-secondary text-lg">Loading attendance...</p>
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
            <h1 className="text-3xl font-bold text-text-primary mb-2">Attendance Management</h1>
            <p className="text-text-secondary">
              Mark and track worker attendance
            </p>
          </div>
          {selectedWorkerId && (
            <button
              onClick={handleExportReport}
              className="bg-success-green hover:bg-success-light text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
            >
              <Download className="w-5 h-5" />
              Export Report
            </button>
          )}
        </div>

        {/* Company and Worker Selection */}
        <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Company Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Company
              </label>
              <div className="relative">
                <Building2 className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={selectedCompanyId}
                  onChange={(e) => {
                    setSelectedCompanyId(e.target.value);
                    setSelectedWorkerId('');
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

            {/* Worker Selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Select Worker
              </label>
              <div className="relative">
                <Users className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <select
                  value={selectedWorkerId}
                  onChange={(e) => setSelectedWorkerId(e.target.value)}
                  disabled={!selectedCompanyId || companyWorkers.length === 0}
                  className="w-full pl-10 pr-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none min-h-[44px] appearance-none bg-white cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <option value="">Select Worker</option>
                  {companyWorkers.map((worker) => (
                    <option key={worker.id} value={worker.id}>
                      {worker.name} ({worker.role || 'Labour'})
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

        {/* Attendance Summary */}
        {summary && selectedWorker && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <h2 className="text-xl font-bold text-text-primary mb-4">
              Attendance Summary - {selectedWorker.name}
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-green-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-success-green">{summary.present}</p>
                <p className="text-sm text-gray-600">Present</p>
              </div>
              <div className="bg-red-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-danger-red">{summary.absent}</p>
                <p className="text-sm text-gray-600">Absent</p>
              </div>
              <div className="bg-yellow-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-warning-orange">{summary.halfDay}</p>
                <p className="text-sm text-gray-600">Half Day</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 text-center">
                <p className="text-2xl font-bold text-primary-blue">
                  {Math.round(summary.daysWorked)}
                </p>
                <p className="text-sm text-gray-600">Days Worked</p>
              </div>
            </div>
          </div>
        )}

        {/* Bulk Actions */}
        {selectedCompanyId && companyWorkers.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-text-primary">Bulk Actions</h2>
              <button
                onClick={() => setBulkMode(!bulkMode)}
                className={`px-4 py-2 rounded-lg font-medium transition-all ${
                  bulkMode
                    ? 'bg-primary-blue text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {bulkMode ? 'Bulk Mode ON' : 'Enable Bulk Mode'}
              </button>
            </div>
            {bulkMode && (
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => {
                    const today = new Date();
                    setSelectedDate(today);
                    handleBulkMark('present');
                  }}
                  className="bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
                >
                  <CheckSquare className="w-5 h-5" />
                  Mark All Present (Today)
                </button>
                <button
                  onClick={() => {
                    const today = new Date();
                    setSelectedDate(today);
                    handleBulkMark('absent');
                  }}
                  className="bg-red-500 hover:bg-red-600 text-white font-semibold py-3 px-6 rounded-lg transition-all flex items-center gap-2 min-h-[44px]"
                >
                  <XSquare className="w-5 h-5" />
                  Mark All Absent (Today)
                </button>
              </div>
            )}
          </div>
        )}

        {/* Attendance Calendar */}
        {selectedWorkerId && selectedWorker ? (
          <AttendanceCalendar
            workerId={selectedWorkerId}
            companyId={selectedCompanyId}
            attendance={attendance}
            onDateClick={handleDateClick}
            selectedMonth={selectedMonth}
            onMonthChange={setSelectedMonth}
            readOnly={false}
          />
        ) : (
          <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-12 text-center">
            <Calendar className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-text-primary mb-2">
              Select Company and Worker
            </h3>
            <p className="text-text-secondary">
              Please select a company and worker to view and mark attendance
            </p>
          </div>
        )}

        {/* Mark Attendance Modal */}
        {showMarkModal && selectedWorker && selectedDate && (
          <MarkAttendance
            isOpen={showMarkModal}
            onClose={() => {
              setShowMarkModal(false);
              setSelectedDate(null);
            }}
            worker={selectedWorker}
            date={selectedDate}
            currentStatus={
              workerAttendance.find(
                (a) => a.date === formatDate(selectedDate)
              )?.status || null
            }
            onSave={handleSaveAttendance}
          />
        )}
      </div>
    </Layout>
  );
};

export default AttendanceView;

