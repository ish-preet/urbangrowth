import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Suspense, lazy } from 'react';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';
import AppShell from './components/AppShell';
import LoadingState from './components/LoadingState';

const LoginPage = lazy(() => import('./pages/LoginPage'));
const DashboardPage = lazy(() => import('./pages/DashboardPage'));
const MapPage = lazy(() => import('./pages/MapPage'));
const ZonesPage = lazy(() => import('./pages/ZonesPage'));
const AdminPage = lazy(() => import('./pages/AdminPage'));

function ProtectedRoutes() {
  const { token, booting } = useAuth();

  if (booting) {
    return <LoadingState fullScreen label="Loading your market workspace" />;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return <AppShell />;
}

function AppRoutes() {
  const { token } = useAuth();

  return (
    <Suspense fallback={<LoadingState fullScreen label="Loading application modules" />}>
      <Routes>
        <Route path="/login" element={token ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
        <Route element={<ProtectedRoutes />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/zones" element={<ZonesPage />} />
          <Route path="/admin" element={<AdminPage />} />
        </Route>
        <Route path="*" element={<Navigate to={token ? '/dashboard' : '/login'} replace />} />
      </Routes>
    </Suspense>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3500,
            style: {
              background: '#132634',
              color: '#f5efe3',
              border: '1px solid rgba(237, 221, 197, 0.18)',
            },
          }}
        />
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}
