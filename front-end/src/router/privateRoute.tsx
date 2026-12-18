import { Navigate, Outlet, useLocation } from 'react-router-dom';
import Navbar from '../components/layout/navbar/navbar';
import Footer from '../components/layout/footer/footer';
import { useAuth } from '../hooks/useAuth';

export function PorPerfil({ role }: { role: 'ROLE_RESTAURANTE' | 'ROLE_CLIENTE' }) {
  const { user } = useAuth();
  return user?.role === role ? <Outlet /> : <Navigate to="/dashboard" replace />;
}

export function PrivateRoute() {
  const { signed } = useAuth();
  const { pathname } = useLocation();
  if (!signed) return <Navigate to="/login" state={{ destino: pathname }} replace />;
  return <div className="app-shell">
    <Navbar />
    <main className="wrap content"><Outlet /></main>
    <Footer />
  </div>;
}
