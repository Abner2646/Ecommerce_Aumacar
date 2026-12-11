// /src/components/layout/Navbar.jsx

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Phone, MapPin, Send, CheckCheck, Smile, Video, MoreVertical, BadgeCheck, X } from 'lucide-react';
import { marcasApi } from '../../api/marcas.api';
import { vehiculosApi } from '../../api/vehiculos.api';
import { trackContacto } from '../../services/analytics';
import { scrollSuaveA } from '../../utils/scrollSuave';
import useScrolled from '../../hooks/useScrolled';

// Importar símbolos del logo (ajustar rutas según tu estructura)
import symbolLight from '../../assets/images/symbol-aumacar-light-recorte.png'; // recortado al contorno (sin aire a los costados)
import symbolDark from '../../assets/images/symbol-aumacar-dark-recorte.png';

const DROPDOWN_CLOSE_DELAY = 180; // ms antes de cerrar el dropdown
const TELEFONO_URL = 'tel:+542914517000'; // fijo, el mismo que "Llamadas" en el footer
const waLink = (texto) => `https://wa.me/5492914277849?text=${encodeURIComponent(texto)}`;
const WHATSAPP_URL = waLink('Hola Aumacar! No sé qué modelo elegir, ¿me asesoran?');
const MODELOS_POR_MARCA = 2;
const precioCorto = (n) => (n ? `desde $${Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 })}` : 'Consultar precio');
const horaActual = () => new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit', hour12: false });

// ── Tema de la barra según lo que pasa por debajo (como wepo.click) ──
// "noche" = fondo oscuro (barra oscura translúcida, texto claro) · "dia" = fondo claro.
// Una sección puede forzarlo con data-nav-tema="noche|dia"; si no, se mira el primer
// fondo pintado de sus ancestros (fotos y videos cuentan como oscuro).
const esOscuro = (rgb) => {
  const m = rgb.match(/rgba?\(([^)]+)\)/);
  if (!m) return null;
  const [r, g, b, a = 1] = m[1].split(',').map((n) => parseFloat(n));
  if (a < 0.5) return null; // casi transparente: seguir subiendo
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 < 0.5;
};

const temaDebajo = (header) => {
  if (!header) return null;
  const y = header.offsetHeight / 2;
  const capas = document.elementsFromPoint(window.innerWidth / 2, y)
    .filter((el) => !header.contains(el));
  for (const capa of capas) {
    for (let el = capa; el && el !== document.documentElement; el = el.parentElement) {
      if (el.dataset?.navTema) return el.dataset.navTema;
      if (/^(IMG|VIDEO|CANVAS|IFRAME|PICTURE)$/.test(el.tagName)) return 'noche';
      const cs = getComputedStyle(el);
      const fondo = cs.backgroundImage;
      if (fondo && fondo !== 'none') {
        if (!fondo.includes('gradient')) return 'noche'; // imagen de fondo
        const color = fondo.match(/rgba?\([^)]+\)/); // degradado: manda su primer color
        const oscuroDeg = color ? esOscuro(color[0]) : null;
        if (oscuroDeg !== null) return oscuroDeg ? 'noche' : 'dia';
      }
      const oscuro = esOscuro(cs.backgroundColor);
      if (oscuro !== null) return oscuro ? 'noche' : 'dia';
    }
  }
  return 'dia';
};

// Secciones de la home a las que lleva la navbar (ids en HomeSecciones.jsx)
const SECCIONES = [
  { id: 'destacados', label: 'Más vendidos' },
  { id: 'financiacion', label: 'Financiación' },
  { id: 'usados', label: 'Cotizar usado' },
];


const Navbar = () => {
  const { t } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  
  // Estados
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isMobileDropdownOpen, setIsMobileDropdownOpen] = useState(false);
  const [marcas, setMarcas] = useState([]);
  const [vehiculos, setVehiculos] = useState([]);
  const [horaChat, setHoraChat] = useState(horaActual);
  const headerRef = useRef(null);
  
  // Refs para el dropdown
  const dropdownTimeoutRef = useRef(null);
  const dropdownRef = useRef(null);

  // Fetch marcas
  useEffect(() => {
    marcasApi.getAll().then(res => {
      setMarcas(res.marcas || []);
    }).catch(err => {
      console.error('Error al obtener marcas:', err);
    });
  }, []);

  // Modelos para el mega menú de Marcas (destacados primero)
  useEffect(() => {
    vehiculosApi.getAll({ disponible: 'true' })
      .then((res) => setVehiculos(res.vehiculos || []))
      .catch((err) => console.error('Error al obtener vehículos:', err));
  }, []);

  const modelosDe = (marcaId) => vehiculos
    .filter((v) => v.marcaId === marcaId || v.marca?.id === marcaId)
    .sort((a, b) => Number(!!b.destacado) - Number(!!a.destacado))
    // Un solo auto por modelo (hay varias versiones de Jimny, Forester...): queda el destacado
    .filter((v, i, arr) => arr.findIndex((o) => o.modelo?.trim().toLowerCase() === v.modelo?.trim().toLowerCase()) === i);

  // Determinar si estamos en una página de marca (para marcar "Marcas" como activo)
  const isInBrandPage = location.pathname.startsWith('/marca/');
  // En la página de una marca, los links llevan a las secciones de ESA página (modelos, financiación, canje, por qué la marca)
  const slugMarca = isInBrandPage ? decodeURIComponent(location.pathname.split('/')[2] || '') : '';
  const nombreMarca = marcas.find((m) => m.slug === slugMarca)?.nombre
    || (slugMarca ? slugMarca.charAt(0).toUpperCase() + slugMarca.slice(1) : '');
  const secciones = isInBrandPage
    ? [
      { id: 'modelos', label: `Modelos ${nombreMarca}` },
      { id: 'financiacion', label: 'Financiación' },
      { id: 'usados', label: 'Cotizar usado' },
      { id: 'por-que', label: `Por qué ${nombreMarca}` },
    ]
    : SECCIONES;

  // Páginas con fondo claro arriba de todo (sin hero oscuro): el navbar va en texto oscuro
  const isLightPage = location.pathname.startsWith('/comprar/');
  const [tema, setTema] = useState(isLightPage ? 'dia' : 'noche');

  // Isla (como Panthera): arriba de todo va a lo ancho y transparente; apenas se scrollea se encoge en una píldora de vidrio
  const enVehiculo = location.pathname.startsWith('/vehiculo/');
  // En las fichas de vehículo la barra queda arriba: no sigue al scroll ni se vuelve isla
  const isla = useScrolled(24) && !enVehiculo;

  // La barra nos sigue y cambia de color según la sección que tiene debajo
  useEffect(() => {
    let frame = null;
    const medir = () => {
      frame = null;
      const nuevo = temaDebajo(headerRef.current);
      if (nuevo) setTema(nuevo);
    };
    const pedir = () => { if (!frame) frame = requestAnimationFrame(medir); };
    // Las secciones con datos de la API aparecen después: volver a medir un par de veces
    const timers = [0, 300, 1200, 3000].map((ms) => setTimeout(pedir, ms));
    window.addEventListener('scroll', pedir, { passive: true });
    window.addEventListener('resize', pedir);
    return () => {
      timers.forEach(clearTimeout);
      if (frame) cancelAnimationFrame(frame);
      window.removeEventListener('scroll', pedir);
      window.removeEventListener('resize', pedir);
    };
  }, [location.pathname]);

  // Limpiar timeout al desmontar
  useEffect(() => {
    return () => {
      if (dropdownTimeoutRef.current) {
        clearTimeout(dropdownTimeoutRef.current);
      }
    };
  }, []);

  // Cerrar mobile menu al cambiar de ruta
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setIsMobileDropdownOpen(false);
  }, [location.pathname]);

  // Cerrar mobile menu al hacer resize a desktop
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
        setIsMobileDropdownOpen(false);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Bloquear scroll del body cuando el mobile menu está abierto
  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }

    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen]);

  // Handlers del dropdown (desktop)
  const handleDropdownEnter = useCallback(() => {
    // Cancelar cualquier cierre pendiente
    if (dropdownTimeoutRef.current) {
      clearTimeout(dropdownTimeoutRef.current);
      dropdownTimeoutRef.current = null;
    }
    setHoraChat(horaActual());
    setIsDropdownOpen(true);
  }, []);

  const handleDropdownLeave = useCallback(() => {
    // Delay antes de cerrar
    dropdownTimeoutRef.current = setTimeout(() => {
      setIsDropdownOpen(false);
    }, DROPDOWN_CLOSE_DELAY);
  }, []);

  // Cerrar dropdown con Escape
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setIsDropdownOpen(false);
        setIsMobileMenuOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, []);

  // Ir a una sección de la home: en la home baja con scroll animado,
  // desde otra página navega con el hash y la home hace la animación al llegar
  const irA = useCallback((id) => {
    setIsMobileMenuOpen(false);
    setIsDropdownOpen(false);
    if (location.pathname === '/' && scrollSuaveA(id)) return;
    // En una marca, baja a la sección de esa misma página (no vuelve a la home)
    if (location.pathname.startsWith('/marca/') && scrollSuaveA(id, 70)) return;
    navigate(`/#${id}`);
  }, [location.pathname, navigate]);

  // Clase activa para NavLink
  const getLinkClass = (isActive) => {
    const baseClass = 'cns-navbar-link';
    return isActive ? `${baseClass} cns-navbar-link--active` : baseClass;
  };

  return (
    <header
      ref={headerRef}
      className={`cns-navbar ${isla ? 'cns-navbar--isla' : ''} ${enVehiculo ? 'cns-navbar--quieta' : ''}`}
      data-tema={tema}
      role="banner"
    >
      <nav className={`cns-navbar-container${location.pathname.startsWith('/vehiculo/') ? ' cns-navbar-container--solo-logo' : ''}`} aria-label={t('navbar.ariaLabel')}>
        {/* Logo */}
        {/* El logo vuelve a la intro cinematográfica del hero (Home escucha 'aumacar:intro') */}
        <Link
          to="/"
          className="cns-navbar-logo"
          aria-label={t('navbar.logoAriaLabel')}
          onClick={(e) => {
            e.preventDefault();
            setIsMobileMenuOpen(false);
            if (location.pathname === '/') window.dispatchEvent(new Event('aumacar:intro'));
            else navigate('/', { state: { intro: true } });
          }}
        >
          {/* Los dos logos están siempre: el CSS muestra el que corresponde al tema */}
          <img src={symbolLight} alt="" aria-hidden="true" className="cns-navbar-logo-symbol cns-navbar-logo-symbol--light" />
          <img src={symbolDark} alt="" aria-hidden="true" className="cns-navbar-logo-symbol cns-navbar-logo-symbol--dark" />
          <span className="cns-navbar-logo-text">aumacar s.r.l</span>
        </Link>

        {/* Navegación Desktop */}
        <div className="cns-navbar-nav">
          {/* Dropdown Marcas */}
          <div 
            className="cns-navbar-dropdown"
            onMouseEnter={handleDropdownEnter}
            onMouseLeave={handleDropdownLeave}
            ref={dropdownRef}
          >
            <button
              className={getLinkClass(false)}
              aria-expanded={isDropdownOpen}
              aria-haspopup="true"
            >
              {t('navbar.brands')}
              <svg 
                className={`cns-navbar-dropdown-arrow ${isDropdownOpen ? 'cns-navbar-dropdown-arrow--open' : ''}`}
                width="12" 
                height="12" 
                viewBox="0 0 12 12" 
                fill="none"
              >
                <path 
                  d="M2 4L6 8L10 4" 
                  stroke="currentColor" 
                  strokeWidth="2" 
                  strokeLinecap="round" 
                  strokeLinejoin="round"
                />
              </svg>
            </button>

            {/* Mega menú: una columna por marca con sus modelos + tarjeta de asesoramiento */}
            <div
              className={`cns-mega ${isDropdownOpen ? 'cns-mega--open' : ''}`}
              role="menu"
              style={{ gridTemplateColumns: `repeat(${Math.max(marcas.length, 1)}, minmax(0, 1fr)) 17.75rem` }}
              onMouseEnter={handleDropdownEnter}
              onMouseLeave={handleDropdownLeave}
            >
              {marcas.map((marca, col) => {
                const modelos = modelosDe(marca.id);
                return (
                  <div key={marca.id} className="cns-mega-col">
                    <div className="cns-mega-head">
                      <span className="cns-mega-brandwrap">
                        <span className="cns-mega-brand">{marca.nombre}</span>
                      </span>
                      <Link to={`/marca/${marca.slug}`} className="cns-mega-all" onClick={() => setIsDropdownOpen(false)}>
                        Ver todos
                      </Link>
                    </div>
                    <div className="cns-mega-grid">
                      {modelos.slice(0, MODELOS_POR_MARCA).map((v, i) => {
                        const foto = v.imagenes?.find((im) => im.esPrincipal)?.url || v.imagenes?.[0]?.url;
                        return (
                          <Link key={v.id} to={`/vehiculo/${v.slug}`} className="cns-mega-car" role="menuitem"
                            style={{ '--i': col * MODELOS_POR_MARCA + i }}
                            onClick={() => setIsDropdownOpen(false)}>
                            {foto
                              ? <img className="cns-mega-img" src={foto} alt="" loading="lazy" />
                              : <span className="cns-mega-img cns-mega-img--vacia" aria-hidden="true" />}
                            <span className="cns-mega-info">
                              <span className="cns-mega-name">{v.modelo?.toLowerCase()}</span>
                              <span className="cns-mega-price">{precioCorto(v.precio)}</span>
                            </span>
                          </Link>
                        );
                      })}
                      {modelos.length === 0 && (
                        <Link to={`/marca/${marca.slug}`} className="cns-mega-empty" onClick={() => setIsDropdownOpen(false)}>
                          Ver la línea {marca.nombre}
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
              {/* Toda la tarjeta es un link: un clic en cualquier parte abre WhatsApp */}
              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="cns-mega-help"
                style={{ '--i': marcas.length * MODELOS_POR_MARCA }}
                aria-label="Escribinos por WhatsApp para que te ayudemos a elegir"
                onClick={() => { trackContacto('whatsapp', 'navbar_mega'); setIsDropdownOpen(false); }}
              >
                <div className="cns-mega-help-head">
                  <span className="cns-mega-help-avatar" aria-hidden="true">
                    <img src={symbolLight} alt="" />
                  </span>
                  <span className="cns-mega-help-who">
                    <strong>
                      Aumacar
                      <BadgeCheck size={13} strokeWidth={2.4} className="cns-mega-help-verified" aria-hidden="true" />
                    </strong>
                    <span><i aria-hidden="true" /> en línea</span>
                  </span>
                  <span className="cns-mega-help-tools" aria-hidden="true">
                    <Video size={14} strokeWidth={2} />
                    <Phone size={13} strokeWidth={2} />
                    <MoreVertical size={14} strokeWidth={2} />
                  </span>
                </div>
                <div className="cns-mega-help-chat">
                  <span className="cns-mega-help-day">Hoy</span>
                  <span className="cns-mega-help-msg cns-mega-help-msg--in">
                    ¡Hola! ¿Qué tipo de auto buscás?
                    <span className="cns-mega-help-meta">{horaChat}</span>
                  </span>
                  <span className="cns-mega-help-msg cns-mega-help-msg--out">
                    Hola, ¿me ayudan a elegir?
                    <span className="cns-mega-help-meta">
                      {horaChat}
                      <CheckCheck size={13} strokeWidth={2.4} className="cns-mega-help-ticks" aria-hidden="true" />
                    </span>
                  </span>
                  <span className="cns-mega-help-msg cns-mega-help-msg--in">
                    <b>Te ayudamos a elegir.</b> Escribinos y te asesoramos.
                    <span className="cns-mega-help-meta">{horaChat}</span>
                  </span>
                </div>
                <span className="cns-mega-help-input" aria-hidden="true">
                  <span className="cns-mega-help-field">
                    <Smile size={15} strokeWidth={2} />
                    <span>Escribinos…</span>
                  </span>
                  <span className="cns-mega-help-send"><Send size={14} strokeWidth={2.3} /></span>
                </span>
              </a>
            </div>
          </div>

          {/* Secciones de la home: se subrayan solo al pasar el mouse, no según la sección que se ve */}
          {secciones.map(({ id, label }) => (
            <button
              key={id}
              type="button"
              className="cns-navbar-link"
              onClick={() => irA(id)}
            >
              {label}
            </button>
          ))}
        </div>

        {/* Acciones (derecha) */}
        <div className="cns-navbar-actions">
          {/* Badge con la ubicación: lleva a la sección del mapa */}
          <button
            type="button"
            className="cns-navbar-ubicacion"
            onClick={() => { trackContacto('mapa', 'navbar'); irA('ubicacion'); }}
            aria-label="Ubicación: Alvarado 802, Bahía Blanca. Ver en el mapa"
          >
            <span className="cns-navbar-ubicacion-ico" aria-hidden="true"><MapPin size={13} strokeWidth={2.3} /></span>
            <span className="cns-navbar-ubicacion-txt">
              Alvarado 802 <i aria-hidden="true">·</i> <b>Bahía Blanca</b>
            </span>
          </button>
        </div>

        {/* Botón Hamburguesa Mobile */}
        <button
          className={`cns-navbar-hamburger ${isMobileMenuOpen ? 'cns-navbar-hamburger--open' : ''}`}
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          aria-expanded={isMobileMenuOpen}
          aria-controls="mobile-menu"
          aria-label={isMobileMenuOpen ? t('navbar.closeMenu') : t('navbar.openMenu')}
        >
          <span className="cns-navbar-hamburger-line"></span>
          <span className="cns-navbar-hamburger-line"></span>
          <span className="cns-navbar-hamburger-line"></span>
        </button>

        {/* Mobile Menu Backdrop */}
        {isMobileMenuOpen && (
          <div
            className="cns-navbar-mobile-backdrop"
            style={{ position: 'fixed', top: 0, left: 0, width: '100vw', height: '100vh', background: 'rgba(0,0,0,0.35)', zIndex: 1000 }}
            onClick={() => setIsMobileMenuOpen(false)}
            aria-hidden="true"
          />
        )}
        {/* Mobile Menu */}
        <div 
          id="mobile-menu"
          className={`cns-navbar-mobile ${isMobileMenuOpen ? 'cns-navbar-mobile--open' : ''}`}
          aria-hidden={!isMobileMenuOpen}
          data-lenis-prevent
          style={{ zIndex: 1001 }}
        >
          <div className="cns-navbar-mobile-content">
            {/* Cabecera del menú: logo + cerrar (X) */}
            <div className="cns-navbar-mobile-head">
              <span className="cns-navbar-mobile-brand" aria-hidden="true">
                <img src={symbolDark} alt="" />
                aumacar s.r.l
              </span>
              <button
                type="button"
                className="cns-navbar-mobile-close"
                aria-label={t('navbar.closeMenu')}
                onClick={() => setIsMobileMenuOpen(false)}
              >
                <X size={26} strokeWidth={1.8} aria-hidden="true" />
              </button>
            </div>
            {/* Marcas + Contacto */}
            <div className="cns-navbar-mobile-list">
              <span className="cns-navbar-mobile-label">{t('navbar.brands')}</span>
              {marcas.map(marca => (
                <a
                  key={marca.id}
                  href={`/marca/${marca.slug}`}
                  className={`cns-navbar-mobile-link cns-navbar-mobile-link--brand ${location.pathname === `/marca/${marca.slug}` ? 'cns-navbar-mobile-link--active' : ''}`}
                  onClick={() => setIsMobileMenuOpen(false)}
                >
                  {marca.nombre?.toUpperCase()}
                </a>
              ))}
              {secciones.map(({ id, label }) => (
                <button key={id} type="button" className="cns-navbar-mobile-link" onClick={() => irA(id)}>
                  {label}
                </button>
              ))}
            </div>

            {/* Acciones mobile */}
            <div className="cns-navbar-mobile-actions">
              <button
                type="button"
                className="cns-navbar-btn cns-navbar-btn--gradient"
                onClick={() => { trackContacto('mapa', 'navbar_mobile'); irA('ubicacion'); }}
              >
                <span className="cns-navbar-btn-ico" aria-hidden="true"><MapPin size={15} strokeWidth={2.3} /></span>
                <span className="cns-navbar-btn-label">Visitar</span>
              </button>
              <a
                href={TELEFONO_URL}
                className="cns-navbar-btn cns-navbar-btn--outline"
                onClick={() => {
                  trackContacto('telefono', 'navbar_mobile');
                  setIsMobileMenuOpen(false);
                }}
              >
                <span className="cns-navbar-btn-ico" aria-hidden="true"><Phone size={15} strokeWidth={2.3} /></span>
                <span className="cns-navbar-btn-label">Llamar</span>
              </a>
            </div>
          </div>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;