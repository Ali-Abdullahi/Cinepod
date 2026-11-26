// App shell: routes users to Login → Onboarding → Profile based on auth/profile state.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/useAuth.jsx';
import Login from './pages/Login.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Profile from './pages/Profile.jsx';
import './App.css';

function Gate() {
  const { user, profile, loading } = useAuth();
  if (loading) return <main className="card">Loading…</main>;
  if (!user) return <Login />;
  if (!profile) return <Onboarding />;
  return (
    <Routes>
      <Route path="/profile" element={<Profile />} />
      <Route path="*" element={<Navigate to="/profile" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Gate />
      </AuthProvider>
    </BrowserRouter>
  );
}
