import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './AuthContext';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AppLayout from './components/AppLayout';
import Dashboard from './pages/app/Dashboard';
import AbsensiGuru from './pages/app/AbsensiGuru';
import AbsensiSiswa from './pages/app/AbsensiSiswa';
import RekapSiswa from './pages/app/RekapSiswa';
import RekapGuru from './pages/app/RekapGuru';
import DataSiswa from './pages/app/DataSiswa';
import ManageUsers from './pages/app/ManageUsers';

const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ children, adminOnly }) => {
  const { user, profile, loading } = useAuth();

  if (loading) return <div className="flex items-center justify-center h-screen bg-black text-emerald-500">Loading...</div>;
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && profile?.role !== 'admin') return <Navigate to="/app/dashboard" />;

  return <>{children}</>;
};

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          
          <Route path="/app" element={<ProtectedRoute><AppLayout /></ProtectedRoute>}>
            <Route index element={<Navigate to="/app/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="absensi-guru" element={<AbsensiGuru />} />
            <Route path="absensi-siswa" element={<AbsensiSiswa />} />
            <Route path="rekap/siswa" element={<RekapSiswa />} />
            
            {/* Admin Only Routes */}
            <Route path="rekap/guru" element={<ProtectedRoute adminOnly><RekapGuru /></ProtectedRoute>} />
            <Route path="data-siswa" element={<ProtectedRoute adminOnly><DataSiswa /></ProtectedRoute>} />
            <Route path="users" element={<ProtectedRoute adminOnly><ManageUsers /></ProtectedRoute>} />
          </Route>

          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
}
