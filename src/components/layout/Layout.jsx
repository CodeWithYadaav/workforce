import Sidebar from './Sidebar.jsx';
import Navbar from './Navbar.jsx';

/**
 * Layout Component
 * Main layout wrapper with Sidebar and Navbar
 * Provides consistent structure for all protected pages
 */
const Layout = ({ children }) => {
  return (
    <div className="min-h-screen bg-bg-secondary">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Area */}
      <div className="lg:ml-64 min-h-screen">
        {/* Navbar */}
        <Navbar />

        {/* Page Content */}
        <main className="p-4 md:p-6 lg:p-8 pb-8 safe-top safe-bottom">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;

