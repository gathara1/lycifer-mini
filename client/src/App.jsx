
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';

import Landing from './pages/Landing';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Admin from './pages/Admin';
import Setup from './pages/Setup';

const BOT_NAME = 'VØRAX MiniBot';
const CREATOR = '𝑳𝒀𝑪𝑰𝑭𝑬𝑹';
const LOGO = 'https://files.catbox.moe/d84xgw.png';

const LoadingScreen = () => (
  <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#09090b] z-50">
    <div className="relative w-24 h-24 mb-6">
      <div className="absolute inset-0 rounded-full border-2 border-red-900/30 border-t-red-600 animate-spin" />
      <div className="absolute inset-2 rounded-full border border-red-600/20" />
      <div className="absolute inset-0 flex items-center justify-center">
        <img
          src={LOGO}
          alt={BOT_NAME}
          className="w-16 h-16 object-cover rounded-full border border-red-600/50"
        />
      </div>
    </div>

    <h2 className="text-xl font-bold tracking-wider text-white">
      VØRAX <span className="text-red-600">MiniBot</span>
    </h2>

    <p className="mt-2 text-xs tracking-widest text-red-500">
      POWERED BY {CREATOR}
    </p>

    <p className="mt-4 text-sm text-gray-500">
      Initializing system...
    </p>
  </div>
);

const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;

  return children;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== 'admin') {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) return <LoadingScreen />;
  if (user) return <Navigate to="/dashboard" replace />;

  return children;
};

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/setup" element={<Setup />} />

      <Route
        path="/login"
        element={
          <PublicRoute>
            <Login />
          </PublicRoute>
        }
      />

      <Route
        path="/signup"
        element={
          <PublicRoute>
            <Signup />
          </PublicRoute>
        }
      />

      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <Dashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/admin"
        element={
          <AdminRoute>
            <Admin />
          </AdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'rgba(12, 8, 12, 0.97)',
            border: '1px solid rgba(220, 20, 60, 0.25)',
            color: '#f8fafc',
            fontFamily: 'Inter, sans-serif',
            fontSize: '0.875rem',
            borderRadius: '12px',
            boxShadow: '0 8px 32px rgba(0, 0, 0, 0.5)',
          },
          success: {
            iconTheme: {
              primary: '#dc143c',
              secondary: '#09090b',
            },
          },
          error: {
            iconTheme: {
              primary: '#ef4444',
              secondary: '#09090b',
            },
          },
        }}
      />

      <AppRoutes />
    </AuthProvider>
  );
}
