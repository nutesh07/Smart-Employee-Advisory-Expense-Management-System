import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './contexts/AuthContext';
import { ThemeProvider } from './contexts/ThemeContext';
import Layout from './components/Layout';
import AdminLayout from './components/AdminLayout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Register from './pages/Register';
import UserRegister from './pages/UserRegister';
import BankRegister from './pages/BankRegister';
import ForgotPassword from './pages/ForgotPassword';
import Advisory from './pages/Advisory';
import Banking from './pages/Banking';
import SplitExpenses from './pages/SplitExpenses';
import DigitalLocker from './pages/DigitalLocker';
import CustomerCare from './pages/CustomerCare';
import ContactUs from './pages/ContactUs';
import Settings from './pages/Settings';

// Admin Components
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import BankManagement from './pages/admin/BankManagement';
import SubscriptionManagement from './pages/admin/SubscriptionManagement';
import PaymentMonitoring from './pages/admin/PaymentMonitoring';
import SystemHealth from './pages/admin/SystemHealth';
import AdminTest from './pages/admin/AdminTest';

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/register/user" element={<UserRegister />} />
            <Route path="/register/bank" element={<BankRegister />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            
            {/* Admin Routes */}
            <Route path="/admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="banks" element={<BankManagement />} />
              <Route path="subscriptions" element={<SubscriptionManagement />} />
              <Route path="payments" element={<PaymentMonitoring />} />
              <Route path="system" element={<SystemHealth />} />
            </Route>
            <Route path="/admin-test" element={<AdminTest />} />
            
            
            {/* Regular User Routes */}
            <Route path="/" element={<Layout />}>
              <Route index element={<Dashboard />} />
              <Route path="advisory" element={<Advisory />} />
              <Route path="banking" element={<Banking />} />
              <Route path="splits" element={<SplitExpenses />} />
              <Route path="locker" element={<DigitalLocker />} />
              <Route path="contact" element={<ContactUs />} />
              <Route path="support" element={<CustomerCare />} />
              <Route path="settings" element={<Settings />} />
            </Route>
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
