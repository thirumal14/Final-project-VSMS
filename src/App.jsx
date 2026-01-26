import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import RegisterOption from './pages/RegisterOption';
import ViewOption from './pages/ViewOption';
// Placeholders for now, will create next
import CustomerForm from './pages/forms/CustomerForm';
import ServiceCenterForm from './pages/forms/ServiceCenterForm';
import CustomerList from './pages/views/CustomerList';
import ServiceCenterList from './pages/views/ServiceCenterList';
import JobForm from './pages/forms/JobForm';
import VehicleHistory from './pages/views/VehicleHistory';
import CustomerLogin from './pages/customer/CustomerLogin';
import CustomerDashboard from './pages/customer/CustomerDashboard';
import ServiceCenterLogin from './pages/servicecenter/ServiceCenterLogin';
import ServiceCenterDashboard from './pages/servicecenter/ServiceCenterDashboard';

// Protected Route Component with Role Check
const ProtectedRoute = ({ children, allowedRoles = [] }) => {
  const { user, loading } = useAuth();

  if (loading) return <div className="loading">Loading...</div>;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
    // If user is logged in but doesn't have the right role, 
    // redirect them to their respective home dashboard instead of showing denied
    if (user.role === 'customer') return <Navigate to="/customer/dashboard" replace />;
    if (user.role === 'service-center') return <Navigate to="/service-center/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
};

// Layout Component
const MainLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const getThemeClass = () => {
    if (!user) return 'theme-guest';
    switch (user.role) {
      case 'customer': return 'theme-customer';
      case 'service-center': return 'theme-service-center';
      case 'admin': return 'theme-admin';
      default: return 'theme-admin';
    }
  };

  return (
    <div className={`layout ${getThemeClass()}`}>
      <header className="app-header">
        <div className="container header-content">
          <div className="logo">
            <span role="img" aria-label="car">🚗</span> A Centralized Vehicle Management System (CVMS)
          </div>
          {user && (
            <nav style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <span style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
                Logged in as: <strong>{user.username}</strong> ({user.role})
              </span>
              <button onClick={logout} className="btn btn-outline" style={{ padding: '0.4rem 1rem', fontSize: '0.9rem' }}>
                Logout
              </button>
            </nav>
          )}
        </div>
      </header>
      <main className="container" style={{ padding: '7rem 1rem 2rem 1rem' }}>
        <div className="animate-fade-in">
          {children}
        </div>
      </main>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <MainLayout>
          <Routes>
            {/* Public Routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/customer/login" element={<CustomerLogin />} />
            <Route path="/service-center/login" element={<ServiceCenterLogin />} />

            {/* Admin Only Routes */}
            <Route path="/" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <Dashboard />
              </ProtectedRoute>
            } />

            <Route path="/register" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <RegisterOption />
              </ProtectedRoute>
            } />

            <Route path="/register/customer" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CustomerForm />
              </ProtectedRoute>
            } />

            <Route path="/register/service-center" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ServiceCenterForm />
              </ProtectedRoute>
            } />

            <Route path="/view" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ViewOption />
              </ProtectedRoute>
            } />

            <Route path="/view/customers" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <CustomerList />
              </ProtectedRoute>
            } />

            <Route path="/view/service-centers" element={
              <ProtectedRoute allowedRoles={['admin']}>
                <ServiceCenterList />
              </ProtectedRoute>
            } />

            {/* Service Center & Admin Routes */}
            <Route path="/register/job" element={
              <ProtectedRoute allowedRoles={['admin', 'service-center']}>
                <JobForm />
              </ProtectedRoute>
            } />

            {/* All Authenticated Roles (with internal logic protection in the component) */}
            <Route path="/history/:id" element={
              <ProtectedRoute allowedRoles={['admin', 'customer']}>
                <VehicleHistory />
              </ProtectedRoute>
            } />

            {/* Role Specific Dashboards */}
            <Route path="/customer/dashboard" element={
              <ProtectedRoute allowedRoles={['customer']}>
                <CustomerDashboard />
              </ProtectedRoute>
            } />

            <Route path="/service-center/dashboard" element={
              <ProtectedRoute allowedRoles={['service-center']}>
                <ServiceCenterDashboard />
              </ProtectedRoute>
            } />

            {/* Fallback */}
            <Route path="*" element={<Navigate to="/login" replace />} />
          </Routes>
        </MainLayout>
      </Router>
    </AuthProvider>
  );
}

export default App;
