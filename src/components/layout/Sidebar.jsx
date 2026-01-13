import { NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext.jsx';
import {
  LayoutDashboard,
  Building2,
  Users,
  Calendar,
  Wallet,
  ShoppingCart,
  CreditCard,
  User,
  LogOut,
  Menu,
  X,
  Briefcase,
  FileText,
} from 'lucide-react';
import { useState } from 'react';

/**
 * Sidebar Navigation Component
 * Fixed sidebar with navigation menu, user info, and logout
 */
const Sidebar = () => {
  const { fatherName, username, logout } = useAuth();
  const location = useLocation();
  const [isMobileOpen, setIsMobileOpen] = useState(false);

  // Get user initials for avatar
  const getInitials = (name) => {
    if (!name) return username?.charAt(0).toUpperCase() || 'U';
    const parts = name.trim().split(' ');
    if (parts.length >= 2) {
      return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.charAt(0).toUpperCase();
  };

  // Navigation items
  const navItems = [
    {
      path: '/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      path: '/companies',
      label: 'Companies',
      icon: Building2,
    },
    {
      path: '/workers',
      label: 'Workers',
      icon: Users,
    },
    {
      path: '/attendance',
      label: 'Attendance',
      icon: Calendar,
    },
    {
      path: '/payments',
      label: 'Payments',
      icon: Wallet,
    },
    {
      path: '/expenses',
      label: 'Expenses',
      icon: ShoppingCart,
    },
    {
      path: '/loans',
      label: 'Loans',
      icon: CreditCard,
    },
    {
      path: '/reports',
      label: 'Reports',
      icon: FileText,
    },
    {
      path: '/profile',
      label: 'Profile',
      icon: User,
    },
  ];

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      logout();
    }
  };

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsMobileOpen(!isMobileOpen)}
        className="lg:hidden fixed top-4 left-4 z-50 bg-bg-dark text-white p-3 rounded-lg shadow-lg hover:bg-gray-800 transition-all"
        aria-label="Toggle menu"
      >
        {isMobileOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Mobile Overlay */}
      {isMobileOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/50 z-40"
          onClick={() => setIsMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-screen w-64 bg-bg-dark text-white shadow-2xl z-40 transform transition-transform duration-300 ease-in-out flex flex-col ${
          isMobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header - Fixed */}
        <div className="p-6 border-b border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-primary-blue to-primary-blue-dark rounded-lg flex items-center justify-center shadow-lg">
              <Briefcase className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-lg">WorkForce Pro</h2>
              <p className="text-xs text-gray-400">Management System</p>
            </div>
          </div>
        </div>

        {/* User Info - Fixed */}
        <div className="p-4 bg-gray-800/50 border-b border-gray-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-primary-blue rounded-full flex items-center justify-center text-lg font-bold text-white">
              {getInitials(username || fatherName)}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-base truncate">
                {username || fatherName || 'User'}
              </p>
              <p className="text-xs text-gray-400">Contractor</p>
            </div>
          </div>
        </div>

        {/* Navigation Links - Scrollable */}
        <nav className="flex-1 overflow-y-auto scrollbar-thin p-4 space-y-2 min-h-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActiveRoute = location.pathname === item.path || 
                                 (item.path !== '/dashboard' && location.pathname.startsWith(item.path));

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={() => setIsMobileOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-4 py-3 rounded-lg font-medium transition-all min-h-[44px] ${
                    isActive || isActiveRoute
                      ? 'bg-primary-blue text-white'
                      : 'hover:bg-gray-800 text-gray-300 hover:text-white'
                  }`
                }
              >
                <Icon className="w-6 h-6 flex-shrink-0" />
                <span className="text-base">{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Logout Button - Fixed */}
        <div className="p-4 border-t border-gray-800 bg-bg-dark flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-danger-red text-gray-300 hover:text-white font-medium transition-all min-h-[44px]"
          >
            <LogOut className="w-6 h-6 flex-shrink-0" />
            <span className="text-base">Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;

