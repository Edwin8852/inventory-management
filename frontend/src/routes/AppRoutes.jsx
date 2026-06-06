import React, { Suspense } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import PrivateRoute from './PrivateRoute';
import { useAuth } from '../hooks/useAuth';

// Lazy loading core modules
const Login = React.lazy(() => import('../pages/Login/Login'));
const Dashboard = React.lazy(() => import('../pages/Dashboard/Dashboard'));
const Billing = React.lazy(() => import('../pages/BillingPOS/Billing'));
const Products = React.lazy(() => import('../pages/Products/Products'));
const Inventory = React.lazy(() => import('../pages/Inventory/Inventory'));
const Suppliers = React.lazy(() => import('../pages/Suppliers/Suppliers'));
const Customers = React.lazy(() => import('../pages/Customers/Customers'));
const Categories = React.lazy(() => import('../pages/Categories/Categories'));
const Brands = React.lazy(() => import('../pages/Brands/Brands'));
const Purchases = React.lazy(() => import('../pages/Purchases/Purchases'));
const Invoices = React.lazy(() => import('../pages/Invoices/Invoices'));
const Returns = React.lazy(() => import('../pages/Returns/Returns'));
const Reports = React.lazy(() => import('../pages/Reports/Reports'));
const Settings = React.lazy(() => import('../pages/Settings/Settings'));
const Users = React.lazy(() => import('../pages/Users/Users'));
const Catalog = React.lazy(() => import('../pages/Shop/Catalog'));
const MyOrders = React.lazy(() => import('../pages/MyOrders/MyOrders'));
const NotFound = React.lazy(() => import('../pages/NotFound'));

const RootRedirect = () => {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  if (user.role === 'ADMIN') return <Navigate to="/dashboard" replace />;
  if (user.role === 'SUPPLIER' || user.role === 'CUSTOMER') return <Navigate to="/shop" replace />;
  return <Navigate to="/dashboard" replace />;
};

export const AppRoutes = () => {
  return (
    <Router>
      <Suspense fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
        </div>
      }>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route element={<PrivateRoute allowedRoles={['ADMIN', 'SUPPLIER', 'CUSTOMER']}><Layout /></PrivateRoute>}>
            <Route path="/" element={<RootRedirect />} />
            
            <Route path="/dashboard" element={<Dashboard />} />
            
            {/* Phase 1-5 Core Modules */}
            <Route element={<PrivateRoute allowedRoles={['ADMIN', 'SUPPLIER', 'CUSTOMER']} />}>
              <Route path="/invoices" element={<Invoices />} />
              <Route path="/settings" element={<Settings />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['CUSTOMER', 'SUPPLIER']} />}>
              <Route path="/shop" element={<Catalog />} />
              <Route path="/my-orders" element={<MyOrders />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['ADMIN', 'SUPPLIER']} />}>
              <Route path="/products" element={<Products />} />
              <Route path="/purchases" element={<Purchases />} />
            </Route>

            <Route element={<PrivateRoute allowedRoles={['ADMIN']} />}>
              <Route path="/billing" element={<Billing />} />
              <Route path="/categories" element={<Categories />} />
              <Route path="/brands" element={<Brands />} />
              <Route path="/inventory" element={<Inventory />} />
              <Route path="/suppliers" element={<Suppliers />} />
              <Route path="/customers" element={<Customers />} />
              <Route path="/returns" element={<Returns />} />
              <Route path="/reports" element={<Reports />} />
              <Route path="/users" element={<Users />} />
            </Route>
          </Route>

          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Router>
  );
};
