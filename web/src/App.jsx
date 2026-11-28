// App shell: routes users to Login → Onboarding → Profile based on auth/profile state.
// Signed-in pages get the Nav bar; a branded loader shows while the session loads.
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './lib/useAuth.jsx';
import { LogoMark } from './components/Logo.jsx';
import Nav from './components/Nav.jsx';
import Login from './pages/Login.jsx';
import Onboarding from './pages/Onboarding.jsx';
import Profile from './pages/Profile.jsx';
import './App.css';

function Gate() {
  const { user, profile, loading } = useAuth();
  if (loading) {
    return (
      <div className="center-screen">
        <div className="loader"><LogoMark size={48} />Loading…</div>
      </div>
    );
  }
  if (!user) return <Login />;
  if (!profile) return <Onboarding />;
  return (
    <div className="shell">
      <Nav />
      <Routes>
        <Route path="/profile" element={<Profile />} />
        <Route path="*" element={<Navigate to="/profile" replace />} />
      </Routes>
    </div>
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
