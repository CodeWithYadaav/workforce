import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './contexts/AuthContext.jsx';
import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import Layout from './components/layout/Layout.jsx';
import DashboardHome from './components/dashboard/DashboardHome.jsx';
import LoginPage from './components/auth/LoginPage.jsx';
import SignupPage from './components/auth/SignupPage.jsx';
import CompanyList from './components/companies/CompanyList.jsx';
import CompanyDetail from './components/companies/CompanyDetail.jsx';
import AddCompany from './components/companies/AddCompany.jsx';
import WorkerList from './components/workers/WorkerList.jsx';
import WorkerDetail from './components/workers/WorkerDetail.jsx';
import AddWorker from './components/workers/AddWorker.jsx';
import AttendanceView from './components/attendance/AttendanceView.jsx';
import PaymentsPage from './components/payments/PaymentsPage.jsx';
import AdvancePayment from './components/payments/AdvancePayment.jsx';
import SalaryCalculation from './components/payments/SalaryCalculation.jsx';
import ExpenseTracker from './components/expenses/ExpenseTracker.jsx';
import LoanManagement from './components/loans/LoanManagement.jsx';
import MonthlyReports from './components/reports/MonthlyReports.jsx';

// Placeholder components for other pages (will be created in later phases)
const ProfilePage = () => (
  <Layout>
    <div className="bg-white rounded-xl shadow-lg border-2 border-gray-100 p-8">
      <h2 className="text-2xl font-bold text-text-primary mb-4">Profile</h2>
      <p className="text-text-secondary">Profile and settings page - Coming in Phase 9</p>
    </div>
  </Layout>
);

function App() {
  const { isLoggedIn } = useAuth();

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/login"
        element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <LoginPage />}
      />
      <Route
        path="/signup"
        element={isLoggedIn ? <Navigate to="/dashboard" replace /> : <SignupPage />}
      />

      {/* Protected Routes with Layout */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Layout>
              <DashboardHome />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies"
        element={
          <ProtectedRoute>
            <CompanyList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies/new"
        element={
          <ProtectedRoute>
            <AddCompany />
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies/:id"
        element={
          <ProtectedRoute>
            <CompanyDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/companies/:id/edit"
        element={
          <ProtectedRoute>
            <AddCompany />
          </ProtectedRoute>
        }
      />

      <Route
        path="/workers"
        element={
          <ProtectedRoute>
            <WorkerList />
          </ProtectedRoute>
        }
      />

      <Route
        path="/workers/new"
        element={
          <ProtectedRoute>
            <AddWorker />
          </ProtectedRoute>
        }
      />

      <Route
        path="/workers/:id"
        element={
          <ProtectedRoute>
            <WorkerDetail />
          </ProtectedRoute>
        }
      />

      <Route
        path="/workers/:id/edit"
        element={
          <ProtectedRoute>
            <AddWorker />
          </ProtectedRoute>
        }
      />

      <Route
        path="/attendance"
        element={
          <ProtectedRoute>
            <AttendanceView />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments"
        element={
          <ProtectedRoute>
            <PaymentsPage />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments/advances"
        element={
          <ProtectedRoute>
            <AdvancePayment />
          </ProtectedRoute>
        }
      />

      <Route
        path="/payments/salary"
        element={
          <ProtectedRoute>
            <SalaryCalculation />
          </ProtectedRoute>
        }
      />

      <Route
        path="/expenses"
        element={
          <ProtectedRoute>
            <ExpenseTracker />
          </ProtectedRoute>
        }
      />

      <Route
        path="/loans"
        element={
          <ProtectedRoute>
            <LoanManagement />
          </ProtectedRoute>
        }
      />

      <Route
        path="/reports"
        element={
          <ProtectedRoute>
            <MonthlyReports />
          </ProtectedRoute>
        }
      />

      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfilePage />
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="/" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />

      {/* 404 - Redirect to dashboard or login */}
      <Route path="*" element={<Navigate to={isLoggedIn ? '/dashboard' : '/login'} replace />} />
    </Routes>
  );
}

export default App;
