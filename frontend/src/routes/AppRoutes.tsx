import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Auth from '../pages/auth/Auth';
import Register from '../pages/auth/Register';
import GuardianAI from '../pages/guardian-ai/GuardianAI';
import LandingPage from '../pages/LandingPage';
import ProtectedRoute from '../components/ProtectedRoute';

export default function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth */}
        <Route path="/auth" element={<Auth />} />
        <Route path="/register" element={<Register />} />

        {/* Protected */}
        <Route path="/main" element={<Navigate to="/guardian-ai/new-scan" replace />} />
        <Route path="/guardian-ai" element={<Navigate to="/guardian-ai/new-scan" replace />} />
        <Route
          path="/guardian-ai/:tab"
          element={
            <ProtectedRoute>
              <GuardianAI />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}