// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
// Herramientas de React Query desactivadas: su botón flotante tapaba el WhatsApp
// import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from 'react-hot-toast';
import React, { Suspense, useEffect, useRef } from 'react';

// Analytics
import { trackPageView } from './services/analytics';

// Styles
import './globals.css';
import './styles/main.css';

// Context
import { AuthProvider } from './context/AuthContext.jsx';

// Layouts
import Layout from './components/layout/Layout.jsx';
import SmoothScroll from './components/layout/SmoothScroll.jsx';
import AdminLayout from './components/layout/AdminLayout.jsx';

// Pages
import Home from './pages/public/Home.jsx';
import Login from './pages/public/Login.jsx';
import Plantilla1 from './pages/public/plantilla1.jsx';
import Plantilla2 from './pages/public/plantilla2.jsx';
import Plantilla3 from './pages/public/plantilla3.jsx';
import Dashboard from './pages/admin/Dashboard';
import VehiculosManage from './pages/admin/VehiculosManage';
import VehiculoCreate from './pages/admin/VehiculoCreate';
import VehiculoEdit from './pages/admin/VehiculoEdit';
import MarcasManage from './pages/admin/MarcasManage.jsx';
import CaracteristicasManage from './pages/admin/CaracteristicasManage.jsx';
import ColoresManage from './pages/admin/ColoresManage.jsx';
import VehiculoInfo from './pages/public/VehiculoInfo.jsx';
import ComprarForm from './pages/public/ComprarForm.jsx';
import ClientesManage from './pages/admin/ClientesManage.jsx';

// Lazy load
const MarcaPage = React.lazy(() => import('./pages/public/MarcaPage.jsx'));

// Query Client Configuration
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
      cacheTime: 10 * 60 * 1000,
    },
  },
});

/**
 * Dispara un PageView del Meta Pixel en cada cambio de ruta.
 * El primero lo manda initAnalytics() al arrancar la app.
 * Se saltean /admin y /login: son del panel interno y ensucian las métricas.
 */
function PageViewTracker() {
  const { pathname } = useLocation();
  const esPrimerRender = useRef(true);

  useEffect(() => {
    if (esPrimerRender.current) {
      esPrimerRender.current = false;
      return;
    }
    if (pathname.startsWith('/admin') || pathname.startsWith('/login')) return;
    trackPageView();
  }, [pathname]);

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <BrowserRouter>
          <PageViewTracker />
          <SmoothScroll />
          <Routes>
            {/* ══════════════════════════════════════════════════════════
                RUTAS PÚBLICAS (con Layout principal)
            ══════════════════════════════════════════════════════════ */}
            <Route element={<Layout />}>
              <Route index element={<Home />} />
              <Route path="login" element={<Login />} />
              <Route path="plantilla1" element={<Plantilla1 />} />
              <Route path="plantilla2" element={<Plantilla2 />} />
              <Route path="plantilla3" element={<Plantilla3 />} />
              {/* Ruta dinámica para marcas */}
              <Route path="marca/:slug" element={
                <Suspense fallback={<div>Cargando marca...</div>}>
                  <MarcaPage />
                </Suspense>
              } />
              {/* Ruta dinámica para info de vehículo por nombre */}
              <Route path="vehiculo/:nombre" element={<VehiculoInfo />} />
              {/* Ruta para formulario de compra */}
              <Route path="comprar/:id" element={<ComprarForm />} />
            </Route>

            {/* ══════════════════════════════════════════════════════════
                RUTAS ADMIN (con AdminLayout)
                Todas las rutas hijas heredan el prefijo /admin
            ══════════════════════════════════════════════════════════ */}
            <Route path="admin" element={<AdminLayout />}>
              <Route index element={<Navigate to="dashboard" replace />} />
              <Route path="dashboard" element={<Dashboard />} />
              <Route path="colores" element={<ColoresManage />} />
              <Route path="clientes" element={<ClientesManage />} />
              
              {/* Vehículos */}
              <Route path="vehiculos">
                <Route index element={<VehiculosManage />} />
                <Route path="nuevo" element={<VehiculoCreate />} />
                <Route path="editar/:id" element={<VehiculoEdit />} />
              </Route>

              {/* Catálogos */}
              <Route path="marcas" element={<MarcasManage />} />
              <Route path="caracteristicas" element={<CaracteristicasManage />} />
            </Route>

            {/* ══════════════════════════════════════════════════════════
                404 - Fallback
            ══════════════════════════════════════════════════════════ */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>

          <Toaster
            position="top-right"
            toastOptions={{
              duration: 3000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10b981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 4000,
                iconTheme: {
                  primary: '#ef4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </BrowserRouter>
      </AuthProvider>

      {/* <ReactQueryDevtools initialIsOpen={false} /> */}
    </QueryClientProvider>
  );
}

export default App;