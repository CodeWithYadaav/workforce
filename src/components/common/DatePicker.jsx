import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatDate, formatDateIndian } from '../../utils/dateHelpers.js';

/**
 * Beautiful Date Picker Component
 * Custom date picker with modern design
 */
const DatePicker = ({ value, onChange, label = 'Select Date', maxDate, minDate, name = 'date' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const [currentMonth, setCurrentMonth] = useState(() => {
    if (value) {
      const date = new Date(value);
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    }
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  // Parse selected date properly
  const selectedDate = value ? (() => {
    try {
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        // Try parsing as YYYY-MM-DD format
        const parts = value.split('-');
        if (parts.length === 3) {
          return new Date(parts[0], parts[1] - 1, parts[2]);
        }
        return null;
      }
      return date;
    } catch {
      return null;
    }
  })() : null;
  
  const [year, month] = currentMonth.split('-').map(Number);
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  const currentMonthNum = currentDate.getMonth() + 1;

  // Get first day of month and number of days
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();

  // Generate calendar days
  const calendarDays = [];
  
  // Empty cells for days before month starts
  for (let i = 0; i < startingDayOfWeek; i++) {
    calendarDays.push(null);
  }
  
  // Days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    calendarDays.push(day);
  }

  const handleDateSelect = (e, day) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    if (!day) return;
    
    const selected = new Date(year, month - 1, day);
    const dateStr = formatDate(selected);
    
    // Call onChange with proper event object (same format as regular input)
    if (onChange) {
      const syntheticEvent = {
        target: {
          name: name,
          value: dateStr
        }
      };
      onChange(syntheticEvent);
    }
    setIsOpen(false);
  };

  const handlePreviousMonth = () => {
    const date = new Date(year, month - 2, 1);
    setCurrentMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleNextMonth = () => {
    const date = new Date(year, month, 1);
    setCurrentMonth(`${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`);
  };

  const handleToday = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    const today = new Date();
    const dateStr = formatDate(today);
    if (onChange) {
      onChange({ target: { name: name, value: dateStr } });
    }
    setCurrentMonth(`${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`);
    setIsOpen(false);
  };

  const isDateDisabled = (day) => {
    const date = new Date(year, month - 1, day);
    if (minDate && date < new Date(minDate)) return true;
    if (maxDate && date > new Date(maxDate)) return true;
    return false;
  };

  const isSelectedDate = (day) => {
    if (!selectedDate || !day) return false;
    return (
      selectedDate.getDate() === day &&
      selectedDate.getMonth() === month - 1 &&
      selectedDate.getFullYear() === year
    );
  };

  const isToday = (day) => {
    if (!day) return false;
    return (
      day === currentDate.getDate() &&
      month === currentMonthNum &&
      year === currentYear
    );
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  return (
    <div className="relative" ref={dropdownRef}>
      <label className="block text-sm font-semibold text-gray-700 mb-2">
        {typeof label === 'string' ? label : label}
      </label>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-primary-blue focus:ring-4 focus:ring-primary-blue/20 transition-all text-base outline-none bg-white hover:border-primary-blue/50 flex items-center justify-between min-h-[44px]"
      >
        <div className="flex items-center gap-3">
          <Calendar className="w-5 h-5 text-primary-blue" />
          <span className="text-gray-900 font-medium">
            {selectedDate ? formatDateIndian(selectedDate) : 'Select date'}
          </span>
        </div>
        <ChevronRight
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-90' : ''}`}
        />
      </button>

      {isOpen && (
        <div 
          className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-2xl border-2 border-gray-200 overflow-hidden"
          onMouseDown={(e) => e.preventDefault()}
          onClick={(e) => e.stopPropagation()}
        >
          {/* Month Navigation */}
          <div className="bg-gradient-to-r from-primary-blue to-primary-blue-dark p-4 flex items-center justify-between text-white">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handlePreviousMonth();
              }}
              className="p-2 hover:bg-white/20 rounded-lg transition-all cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-lg font-bold">
              {monthNames[month - 1]} {year}
            </span>
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleNextMonth();
              }}
              className="p-2 hover:bg-white/20 rounded-lg transition-all cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Day Headers */}
          <div className="grid grid-cols-7 gap-1 p-2 bg-gray-50">
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
              <div key={day} className="text-center text-xs font-semibold text-gray-600 py-2">
                {day}
              </div>
            ))}
          </div>

          {/* Calendar Grid */}
          <div className="grid grid-cols-7 gap-1 p-2">
            {calendarDays.map((day, index) => {
              if (day === null) {
                return <div key={`empty-${index}`} className="aspect-square"></div>;
              }

              const disabled = isDateDisabled(day);
              const selected = isSelectedDate(day);
              const today = isToday(day);

              return (
                <button
                  key={day}
                  type="button"
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                  }}
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    if (!disabled && day) {
                      handleDateSelect(e, day);
                    }
                  }}
                  disabled={disabled}
                  className={`aspect-square rounded-lg font-medium text-sm transition-all min-h-[36px] flex items-center justify-center cursor-pointer ${
                    disabled
                      ? 'text-gray-300 cursor-not-allowed opacity-50'
                      : selected
                      ? 'bg-primary-blue text-white shadow-lg scale-110 font-bold'
                      : today
                      ? 'bg-primary-blue/10 text-primary-blue border-2 border-primary-blue font-semibold'
                      : 'text-gray-700 hover:bg-gray-100 hover:scale-105 active:scale-95'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="border-t border-gray-200 p-3 bg-gray-50">
            <button
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                handleToday(e);
              }}
              className="w-full text-sm text-primary-blue font-medium hover:text-primary-blue-dark transition-colors cursor-pointer py-2"
            >
              Select Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DatePicker;

