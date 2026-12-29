import React, { useEffect, useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Gauge, Car, Tag, ListChecks, Palette, Users, MessagesSquare, LogOut, Menu, X, ExternalLink } from 'lucide-react';
import { useAuth } from '../../../hooks/useAuth';
import { cn } from '../utils';

const GRUPOS = [
  { titulo: 'Inicio', secciones: [{ to: '/admin/dashboard', texto: 'Resumen', icono: Gauge }] },
  {
    titulo: 'Catálogo',
    secciones: [
      { to: '/admin/vehiculos', texto: 'Vehículos', icono: Car },
      { to: '/admin/marcas', texto: 'Marcas', icono: Tag },
      { to: '/admin/caracteristicas', texto: 'Características', icono: ListChecks },
      { to: '/admin/colores', texto: 'Colores', icono: Palette },
    ],
  },
  // El CRM es otro sistema, que corre en /admin/crm: se entra con un link común, no con el router del panel.
  { titulo: 'Ventas', secciones: [{ to: '/admin/crm', texto: 'CRM', icono: MessagesSquare, afuera: true }] },
  { titulo: 'Web', secciones: [{ to: '/admin/clientes', texto: 'Clientes', icono: Users }] },
];

/** La marca del panel: el nombre en Outfit y "Panel" debajo. */
function Marca() {
  return (
    <div role="img" aria-label="Aumacar · Panel" className="flex items-center gap-2.5">
      <span className="grid size-9 place-items-center rounded-[12px] bg-gradient-to-br from-slate-800 to-slate-950 font-display text-sm font-bold text-white">A</span>
      <span className="leading-tight">
        <span className="block font-display text-[17px] font-bold tracking-tight text-slate-900">Aumacar</span>
        <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400">Panel</span>
      </span>
    </div>
  );
}

/** Las secciones: la activa en gris claro con su rayita de tinta. */
function Navegacion({ alElegir }) {
  return (
    <nav aria-label="Secciones" className="space-y-5">
      {GRUPOS.map((g) => (
        <div key={g.titulo} className="space-y-1">
          <p className="px-3.5 pb-0.5 text-[9px] font-black uppercase tracking-widest text-slate-400">{g.titulo}</p>
          {g.secciones.map(({ to, texto, icono: Icono, afuera }) => (afuera ? (
            <a
              key={to}
              href={to}
              className="relative flex w-full items-center gap-2.5 rounded-[12px] border border-transparent px-3.5 py-2 text-[13px] font-semibold text-slate-500 transition-all duration-300 bento-tactil-44 hover:border-slate-200 hover:bg-white hover:text-slate-900 hover:shadow-md hover:shadow-slate-900/5"
            >
              <Icono size={18} strokeWidth={2} aria-hidden="true" />
              {texto}
            </a>
          ) : (
            <NavLink
              key={to}
              to={to}
              onClick={alElegir}
              className={({ isActive }) => cn(
                'relative flex w-full items-center gap-2.5 rounded-[12px] border px-3.5 py-2 text-[13px] font-semibold transition-all duration-300 bento-tactil-44',
                isActive ? 'border-transparent bg-slate-100/80 font-bold text-slate-900' : 'border-transparent text-slate-500 hover:border-slate-200 hover:bg-white hover:text-slate-900 hover:shadow-md hover:shadow-slate-900/5',
              )}
            >
              {({ isActive }) => (
                <>
                  <Icono size={18} strokeWidth={isActive ? 2.5 : 2} aria-hidden="true" />
                  {texto}
                  {isActive ? <span aria-hidden="true" className="absolute -left-3.5 bottom-1.5 top-1.5 w-1 rounded-r-full bg-slate-900" /> : null}
                </>
              )}
            </NavLink>
          )))}
        </div>
      ))}
      <div className="space-y-1">
        <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-2.5 rounded-[12px] px-3.5 py-2 text-[13px] font-semibold text-slate-500 transition-colors hover:text-slate-900 bento-tactil-44">
          <ExternalLink size={18} aria-hidden="true" /> Ver la web
        </a>
      </div>
    </nav>
  );
}

/** Quién entró, con Salir al lado. */
function Sesion({ compacta }) {
  const { user, logout } = useAuth();
  const navegar = useNavigate();
  const salir = (
    <button
      type="button"
      aria-label="Salir"
      title="Salir"
      onClick={() => { logout(); navegar('/login'); }}
      className="grid size-9 place-items-center rounded-full text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900 bento-tactil-44"
    >
      <LogOut size={17} aria-hidden="true" />
    </button>
  );
  if (compacta) return salir;
  const nombre = user?.nombre || user?.email || 'Sesión';
  return (
    <div className="flex items-center gap-2.5 rounded-[16px] border border-transparent bg-white py-1.5 pl-3 pr-1 transition-[box-shadow,border-color] duration-300 hover:border-slate-200 hover:shadow-lg hover:shadow-slate-900/15">
      <span aria-hidden="true" className="grid size-7 shrink-0 place-items-center rounded-full bg-slate-900 text-xs font-bold uppercase text-white">{nombre.charAt(0)}</span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[13px] font-semibold">{nombre}</span>
        {user?.email && user?.nombre ? <span className="block truncate text-[11px] text-slate-400">{user.email}</span> : null}
      </span>
      {salir}
    </div>
  );
}

/** El marco de Manteca: barra lateral blanca en la computadora, barra arriba en el celular. */
export function Marco({ children }) {
  const [abierto, setAbierto] = useState(false);
  const ruta = useLocation().pathname;
  useEffect(() => { setAbierto(false); }, [ruta]);
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => { if (e.key === 'Escape') setAbierto(false); };
    window.addEventListener('keydown', alTeclear);
    return () => window.removeEventListener('keydown', alTeclear);
  }, [abierto]);

  return (
    <div className="bento min-h-screen">
      <aside className="fixed left-0 top-0 z-50 hidden h-full w-[234px] flex-col border-r border-slate-200 bg-white lg:flex">
        <div className="px-6 pb-6 pt-6"><Marca /></div>
        <div className="flex-1 overflow-y-auto px-3.5" data-lenis-prevent><Navegacion /></div>
        <div className="p-3"><Sesion /></div>
      </aside>

      <header className="fixed inset-x-0 top-0 z-50 flex h-16 items-center justify-between border-b border-slate-200 bg-white/90 px-4 backdrop-blur-md lg:hidden">
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setAbierto(true)} aria-label="Abrir el menú" aria-expanded={abierto} className="grid size-11 place-items-center rounded-full text-slate-700 transition-colors hover:bg-slate-100">
            <Menu size={20} aria-hidden="true" />
          </button>
          <Marca />
        </div>
        <Sesion compacta />
      </header>

      {/* Menú del celular: una hoja desde la izquierda sobre un velo claro */}
      {abierto ? (
        <div className="fixed inset-0 z-[60] lg:hidden" data-lenis-prevent>
          <button type="button" aria-label="Cerrar el menú" onClick={() => setAbierto(false)} className="absolute inset-0 bg-white/55 backdrop-blur-md" />
          <div className="bento-ventana absolute inset-y-0 left-0 flex w-[min(19rem,86vw)] flex-col overflow-y-auto bg-white shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)]">
            <div className="flex items-center justify-between px-5 pb-5 pt-4">
              <Marca />
              <button type="button" onClick={() => setAbierto(false)} aria-label="Cerrar el menú" className="grid size-11 place-items-center rounded-full bg-slate-100 text-slate-500"><X size={18} aria-hidden="true" /></button>
            </div>
            <div className="flex-1 px-3.5 pl-7"><Navegacion alElegir={() => setAbierto(false)} /></div>
            <div className="p-3"><Sesion /></div>
          </div>
        </div>
      ) : null}

      <main className="relative min-h-screen px-5 pb-16 pt-24 md:px-8 lg:ml-[234px] lg:px-10 lg:pb-10 lg:pt-8">
        <div className="mx-auto max-w-7xl">{children}</div>
      </main>
    </div>
  );
}
