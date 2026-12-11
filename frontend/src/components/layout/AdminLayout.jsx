// /src/components/layout/AdminLayout.jsx
// El panel con la estética bento de Manteca: marco con barra lateral y la pantalla adentro.

import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import '../bento/bento.css';
import { Marco } from '../bento/marco/Marco';

const AdminLayout = () => {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="bento grid min-h-screen place-items-center">
        <span className="size-10 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" aria-label="Cargando" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;

  return (
    <Marco>
      <Outlet />
    </Marco>
  );
};

export default AdminLayout;
