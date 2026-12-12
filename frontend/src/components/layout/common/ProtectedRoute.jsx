// src/components/common/ProtectedRoute.jsx
import { Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return (
      // Igual que el panel (estética bento): fondo gris claro y un giro oscuro
      <div className="flex min-h-screen items-center justify-center bg-[#f9fafb]">
        <span className="size-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" aria-label="Cargando" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return children;
};

export default ProtectedRoute;