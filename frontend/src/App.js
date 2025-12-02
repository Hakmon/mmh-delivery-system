import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Box } from '@mui/material';
import { useAuthStore } from './store/authStore';
import { useSocketStore } from './store/socketStore';

// Layout
import MainLayout from './components/Layout/MainLayout';
import AuthLayout from './components/Layout/AuthLayout';

// Auth Pages
import Login from './pages/Auth/Login';
import Register from './pages/Auth/Register';

// Main Pages
import Dashboard from './pages/Dashboard/Dashboard';
import DeliveriesList from './pages/Deliveries/DeliveriesList';
import DeliveryCreate from './pages/Deliveries/DeliveryCreate';
import DeliveryDetails from './pages/Deliveries/DeliveryDetails';
import CouriersList from './pages/Couriers/CouriersList';
import CourierDetails from './pages/Couriers/CourierDetails';
import CustomersList from './pages/Customers/CustomersList';
import CustomerDetails from './pages/Customers/CustomerDetails';
import Reports from './pages/Reports/Reports';
import Settings from './pages/Settings/Settings';

// Protected Route Component
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  
  return children;
};

function App() {
  const { isAuthenticated, user, checkAuth } = useAuthStore();
  const { connect, disconnect } = useSocketStore();

  useEffect(() => {
    // Check authentication on mount
    checkAuth();
  }, [checkAuth]);

  useEffect(() => {
    // Connect to WebSocket when authenticated
    if (isAuthenticated && user) {
      connect();
      
      return () => {
        disconnect();
      };
    }
  }, [isAuthenticated, user, connect, disconnect]);

  return (
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      <Routes>
        {/* Auth Routes */}
        <Route path="/login" element={
          isAuthenticated ? <Navigate to="/" replace /> : <AuthLayout><Login /></AuthLayout>
        } />
        <Route path="/register" element={
          isAuthenticated ? <Navigate to="/" replace /> : <AuthLayout><Register /></AuthLayout>
        } />

        {/* Protected Routes */}
        <Route path="/" element={
          <ProtectedRoute>
            <MainLayout />
          </ProtectedRoute>
        }>
          <Route index element={<Dashboard />} />
          
          {/* Deliveries */}
          <Route path="deliveries" element={<DeliveriesList />} />
          <Route path="deliveries/new" element={<DeliveryCreate />} />
          <Route path="deliveries/:id" element={<DeliveryDetails />} />
          
          {/* Couriers */}
          <Route path="couriers" element={<CouriersList />} />
          <Route path="couriers/:id" element={<CourierDetails />} />
          
          {/* Customers */}
          <Route path="customers" element={<CustomersList />} />
          <Route path="customers/:id" element={<CustomerDetails />} />
          
          {/* Reports */}
          <Route path="reports" element={<Reports />} />
          
          {/* Settings */}
          <Route path="settings" element={<Settings />} />
        </Route>

        {/* 404 */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Box>
  );
}

export default App;
