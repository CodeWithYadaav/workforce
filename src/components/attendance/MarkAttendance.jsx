import { useState } from 'react';
import { X, CheckCircle2, AlertCircle, Clock, Calendar as CalendarIcon } from 'lucide-react';
import { formatDate, formatDateIndian } from '../../utils/dateHelpers.js';

/**
 * Mark Attendance Modal Component
 * Modal for marking attendance status for a worker on a specific date
 */
const MarkAttendance = ({ 
  isOpen, 
  onClose, 
  worker, 
  date, 
  currentStatus = null,
  onSave 
}) => {
  const [selectedStatus, setSelectedStatus] = useState(currentStatus || 'present');
  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen || !worker || !date) return null;

  const dateStr = formatDate(date);
  const dateDisplay = formatDateIndian(date);

  const statusOptions = [
    {
      value: 'present',
      label: 'Present',
      icon: CheckCircle2,
      color: 'bg-green-500',
      bgColor: 'bg-green-50',
      borderColor: 'border-green-500',
      textColor: 'text-green-700',
    },
    {
      value: 'absent',
      label: 'Absent',
      icon: AlertCircle,
      color: 'bg-red-500',
      bgColor: 'bg-red-50',
      borderColor: 'border-red-500',
      textColor: 'text-red-700',
    },
    {
      value: 'halfday',
      label: 'Half Day',
      icon: Clock,
      color: 'bg-yellow-500',
      bgColor: 'bg-yellow-50',
      borderColor: 'border-yellow-500',
      textColor: 'text-yellow-700',
    },
    {
      value: 'weekoff',
      label: 'Week Off',
      icon: CalendarIcon,
      color: 'bg-blue-500',
      bgColor: 'bg-blue-50',
      borderColor: 'border-blue-500',
      textColor: 'text-blue-700',
    },
  ];

  const handleSave = async () => {
    setIsSaving(true);
    try {
      if (onSave) {
        await onSave({
          workerId: worker.id,
          date: dateStr,
          status: selectedStatus,
        });
      }
      onClose();
    } catch (error) {
      console.error('Error saving attendance:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Mark Attendance</h3>
            <p className="text-sm text-gray-600 mt-1">
              {worker.name} • {dateDisplay}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        </div>

        {/* Status Options */}
        <div className="p-6">
          <p className="text-sm font-semibold text-gray-700 mb-4">
            Select Attendance Status:
          </p>
          <div className="grid grid-cols-2 gap-3">
            {statusOptions.map((option) => {
              const Icon = option.icon;
              const isSelected = selectedStatus === option.value;

              return (
                <button
                  key={option.value}
                  onClick={() => setSelectedStatus(option.value)}
                  disabled={isSaving}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    isSelected
                      ? `${option.borderColor} ${option.bgColor} shadow-md`
                      : 'border-gray-200 hover:border-gray-300 bg-white'
                  } ${isSaving ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 ${option.color} rounded-lg flex items-center justify-center`}
                    >
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p
                        className={`font-semibold ${
                          isSelected ? option.textColor : 'text-gray-900'
                        }`}
                      >
                        {option.label}
                      </p>
                      {isSelected && (
                        <p className="text-xs text-gray-500 mt-1">Selected</p>
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* Actions */}
        <div className="flex gap-3 p-6 border-t border-gray-200">
          <button
            onClick={onClose}
            disabled={isSaving}
            className="flex-1 border-2 border-gray-300 hover:bg-gray-50 text-gray-700 font-semibold py-3 rounded-lg transition-all disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex-1 bg-primary-blue hover:bg-primary-blue-dark text-white font-semibold py-3 rounded-lg transition-all disabled:opacity-50 flex items-center justify-center gap-2 min-h-[44px]"
          >
            {isSaving ? (
              <>
                <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Saving...</span>
              </>
            ) : (
              <>
                <CheckCircle2 className="w-5 h-5" />
                <span>Save Attendance</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default MarkAttendance;

