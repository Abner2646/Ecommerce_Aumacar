// /src/components/layout/Layout.jsx

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';
import Footer from './Footer';
import { useLocation } from 'react-router-dom';

const Layout = () => {
  const location = useLocation();
  const isLogin = location.pathname.replace(/\/$/, '') === '/login';
  const hideFooter = isLogin || location.pathname.startsWith('/vehiculo/');
  return (
    <div className="cns-layout-container">
      {/* El login del panel tiene su propio branding: el navbar público quedaba encima */}
      {!isLogin && <Navbar />}
      <main className="cns-layout-main">
        <Outlet />
      </main>
      {!hideFooter && <Footer />}
    </div>
  );
};

export default Layout;