import { useLocation } from 'react-router-dom';
import { Bell, Search } from 'lucide-react';
import { formatDateTime } from '../../utils/dateHelpers.js';
import { useState, useEffect } from 'react';

/**
 * Navbar Component
 * Top navigation bar with page title, search, and notifications
 */
const Navbar = () => {
  const location = useLocation();
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);

    return () => clearInterval(interval);
  }, []);

  // Get page title from route
  const getPageTitle = () => {
    const path = location.pathname;
    
    // Handle nested routes
    if (path.startsWith('/payments/advances')) return 'Advance Payments';
    if (path.startsWith('/payments/salary')) return 'Salary Calculation';
    if (path.startsWith('/payments')) return 'Payments';
    if (path.startsWith('/expenses')) return 'Expenses';
    if (path.startsWith('/loans')) return 'Loans';
    if (path.startsWith('/reports')) return 'Monthly Reports';
    if (path.startsWith('/companies')) {
      if (path.includes('/new')) return 'Add Company';
      if (path.includes('/edit')) return 'Edit Company';
      if (path !== '/companies') return 'Company Details';
      return 'Companies';
    }
    if (path.startsWith('/workers')) {
      if (path.includes('/new')) return 'Add Worker';
      if (path.includes('/edit')) return 'Edit Worker';
      if (path !== '/workers') return 'Worker Details';
      return 'Workers';
    }
    
    const titles = {
      '/dashboard': 'Dashboard',
      '/companies': 'Companies',
      '/workers': 'Workers',
      '/attendance': 'Attendance',
      '/payments': 'Payments',
      '/expenses': 'Expenses',
      '/loans': 'Loans',
      '/profile': 'Profile',
    };

    return titles[path] || 'Dashboard';
  };

  return (
    <nav className="bg-white border-b-2 border-border-light shadow-sm sticky top-0 z-30">
      <div className="px-6 py-4">
        <div className="flex items-center justify-between">
          {/* Left Section - Page Title */}
          <div className="flex-1">
            <h1 className="text-2xl font-bold text-text-primary">{getPageTitle()}</h1>
            <p className="text-sm text-text-secondary mt-1">
              {formatDateTime(currentTime)}
            </p>
          </div>

          {/* Right Section - Actions */}
          <div className="flex items-center gap-4">
            {/* Search Button (Placeholder for future) */}
            <button
              className="p-3 hover:bg-bg-tertiary rounded-lg transition-all text-text-secondary hover:text-text-primary"
              aria-label="Search"
            >
              <Search className="w-6 h-6" />
            </button>

            {/* Notifications Button (Placeholder for future) */}
            <button
              className="relative p-3 hover:bg-bg-tertiary rounded-lg transition-all text-text-secondary hover:text-text-primary"
              aria-label="Notifications"
            >
              <Bell className="w-6 h-6" />
              {/* Notification badge - can be shown conditionally */}
              {/* <span className="absolute top-2 right-2 w-2 h-2 bg-danger-red rounded-full"></span> */}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;

