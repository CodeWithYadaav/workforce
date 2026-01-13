import { useState } from 'react';
import { ChevronLeft, ChevronRight, CheckCircle2, X, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { getDatesInMonth, formatDate, getDayName, getMonthName, getPreviousMonth, getNextMonth } from '../../utils/dateHelpers.js';

/**
 * Attendance Calendar Component
 * Visual calendar for displaying and marking attendance
 */
const AttendanceCalendar = ({ 
  workerId, 
  companyId, 
  attendance = [], 
  onDateClick,
  selectedMonth,
  onMonthChange,
  readOnly = false 
}) => {
  const [hoveredDate, setHoveredDate] = useState(null);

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

  // Get attendance for a specific date
  const getAttendanceForDate = (date) => {
    if (!date) return null;
    const dateStr = formatDate(date);
    return attendance.find(
      (a) => a.workerId === workerId && a.date === dateStr
    );
  };

  // Get status color and label
  const getStatusInfo = (status) => {
    switch (status) {
      case 'present':
        return {
          bg: 'bg-green-100',
          border: 'border-green-500',
          text: 'text-green-900',
          label: 'P',
          icon: CheckCircle2,
        };
      case 'absent':
        return {
          bg: 'bg-red-100',
          border: 'border-red-500',
          text: 'text-red-900',
          label: 'A',
          icon: X,
        };
      case 'halfday':
        return {
          bg: 'bg-yellow-100',
          border: 'border-yellow-500',
          text: 'text-yellow-900',
          label: 'H',
          icon: Clock,
        };
      case 'weekoff':
        return {
          bg: 'bg-blue-100',
          border: 'border-blue-500',
          text: 'text-blue-900',
          label: 'W',
          icon: CalendarIcon,
        };
      default:
        return {
          bg: 'bg-gray-50',
          border: 'border-gray-200',
          text: 'text-gray-600',
          label: '',
          icon: null,
        };
    }
  };

  const handleDateClick = (date) => {
    if (!readOnly && onDateClick) {
      onDateClick(date);
    }
  };

  const handlePreviousMonth = () => {
    if (onMonthChange) {
      onMonthChange(getPreviousMonth(selectedMonth));
    }
  };

  const handleNextMonth = () => {
    if (onMonthChange) {
      onMonthChange(getNextMonth(selectedMonth));
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-6">
      {/* Month Navigation */}
      <div className="flex justify-between items-center mb-6">
        <h3 className="text-2xl font-bold text-gray-900">
          {getMonthName(selectedMonth)}
        </h3>
        {!readOnly && (
          <div className="flex gap-2">
            <button
              onClick={handlePreviousMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Previous month"
            >
              <ChevronLeft className="w-6 h-6 text-gray-600" />
            </button>
            <button
              onClick={handleNextMonth}
              className="p-2 hover:bg-gray-100 rounded-lg transition-all min-h-[44px] min-w-[44px] flex items-center justify-center"
              aria-label="Next month"
            >
              <ChevronRight className="w-6 h-6 text-gray-600" />
            </button>
          </div>
        )}
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2">
        {/* Day Headers */}
        {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
          <div
            key={day}
            className="text-center font-semibold text-gray-700 py-2 text-sm"
          >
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
          const status = attendanceRecord?.status || null;
          const statusInfo = getStatusInfo(status);
          const StatusIcon = statusInfo.icon;

          return (
            <button
              key={dateStr}
              onClick={() => handleDateClick(date)}
              onMouseEnter={() => setHoveredDate(dateStr)}
              onMouseLeave={() => setHoveredDate(null)}
              disabled={readOnly}
              className={`aspect-square ${statusInfo.bg} ${statusInfo.border} border-2 rounded-lg flex flex-col items-center justify-center p-2 transition-all min-h-[60px] ${
                readOnly
                  ? 'cursor-default'
                  : 'cursor-pointer hover:scale-105 active:scale-95'
              } ${
                isToday ? 'ring-2 ring-primary-blue ring-offset-2' : ''
              } ${
                hoveredDate === dateStr && !readOnly ? 'shadow-lg' : ''
              }`}
            >
              <span className={`text-lg font-bold ${statusInfo.text}`}>
                {date.getDate()}
              </span>
              {statusInfo.label && (
                <div className="flex items-center gap-1 mt-1">
                  {StatusIcon && (
                    <StatusIcon className={`w-3 h-3 ${statusInfo.text}`} />
                  )}
                  <span className={`text-xs font-semibold ${statusInfo.text}`}>
                    {statusInfo.label}
                  </span>
                </div>
              )}
            </button>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-200">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-sm text-gray-700">Present (P)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span className="text-sm text-gray-700">Absent (A)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span className="text-sm text-gray-700">Half Day (H)</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-blue-500 rounded"></div>
          <span className="text-sm text-gray-700">Week Off (W)</span>
        </div>
      </div>
    </div>
  );
};

export default AttendanceCalendar;

