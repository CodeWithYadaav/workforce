import { useState, useRef, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { getCurrentMonth, getMonthName, getPreviousMonth, getNextMonth } from '../../utils/dateHelpers.js';

/**
 * Beautiful Month Selector Component
 * Custom month picker with modern design
 */
const MonthSelector = ({ value, onChange, label = 'Select Month' }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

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

  const currentMonth = getCurrentMonth();
  const [selectedYear, selectedMonth] = value.split('-').map(Number);
  const currentYear = new Date().getFullYear();

  // Generate years (current year ± 5 years)
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  // Month names
  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const handleMonthSelect = (year, month) => {
    const monthStr = `${year}-${String(month).padStart(2, '0')}`;
    onChange({ target: { value: monthStr } });
    setIsOpen(false);
  };

  const handlePreviousYear = () => {
    if (selectedYear > years[0]) {
      handleMonthSelect(selectedYear - 1, selectedMonth);
    }
  };

  const handleNextYear = () => {
    if (selectedYear < years[years.length - 1]) {
      handleMonthSelect(selectedYear + 1, selectedMonth);
    }
  };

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
            {getMonthName(value)}
          </span>
        </div>
        <ChevronRight
          className={`w-5 h-5 text-gray-400 transition-transform ${isOpen ? 'rotate-90' : ''}`}
        />
      </button>

      {isOpen && (
        <div className="absolute z-50 mt-2 w-full bg-white rounded-xl shadow-2xl border-2 border-gray-200 overflow-hidden">
          {/* Year Navigation */}
          <div className="bg-gradient-to-r from-primary-blue to-primary-blue-dark p-4 flex items-center justify-between text-white">
            <button
              type="button"
              onClick={handlePreviousYear}
              disabled={selectedYear <= years[0]}
              className="p-2 hover:bg-white/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <span className="text-lg font-bold">{selectedYear}</span>
            <button
              type="button"
              onClick={handleNextYear}
              disabled={selectedYear >= years[years.length - 1]}
              className="p-2 hover:bg-white/20 rounded-lg transition-all disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          {/* Month Grid */}
          <div className="p-4 grid grid-cols-3 gap-2">
            {months.map((month, index) => {
              const monthNum = index + 1;
              const isSelected = selectedYear === selectedYear && monthNum === selectedMonth;
              const isCurrentMonth =
                currentYear === selectedYear && monthNum === new Date().getMonth() + 1;

              return (
                <button
                  key={index}
                  type="button"
                  onClick={() => handleMonthSelect(selectedYear, monthNum)}
                  className={`px-4 py-3 rounded-lg font-medium transition-all text-sm ${
                    isSelected
                      ? 'bg-primary-blue text-white shadow-lg scale-105'
                      : isCurrentMonth
                      ? 'bg-primary-blue/10 text-primary-blue border-2 border-primary-blue'
                      : 'bg-gray-50 text-gray-700 hover:bg-gray-100 border-2 border-transparent'
                  }`}
                >
                  {month.substring(0, 3)}
                </button>
              );
            })}
          </div>

          {/* Quick Actions */}
          <div className="border-t border-gray-200 p-3 bg-gray-50">
            <button
              type="button"
              onClick={() => handleMonthSelect(currentYear, new Date().getMonth() + 1)}
              className="w-full text-sm text-primary-blue font-medium hover:text-primary-blue-dark transition-colors"
            >
              Go to Current Month
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default MonthSelector;

