// src/components/public/PlanCanje.jsx
//
// Plan canje (cotizá tu usado) sobre el fondo blanco de la sección: sin card y sin video.
// A la izquierda, un carrusel con los 0km disponibles en la base, recortados (solo el auto,
// sin fondo), que pasan solos; a la derecha, el texto, los tres pasos y el formulario de
// cuatro datos, que abre WhatsApp con el mensaje ya escrito y queda medido en el Pixel.
// Estilos: styles/pages/canje.css (prefijo dg-canje-).
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, MessageCircle } from 'lucide-react';
import { vehiculosApi } from '../../api/vehiculos.api';
import { trackLeadWhatsapp } from '../../services/analytics';
import '../../styles/pages/canje.css';

const WHATSAPP_NUMERO = '5492914277849';
const abrirWhatsApp = (texto) => window.open(
  `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener,noreferrer',
);

// Recortes de los autos (solo el auto, sin fondo) en assets/images/canje: uno por foto, con el
// nombre del slug del auto sin el año (ej.: suzuki-jimny-glx-3p-at.webp). Se cargan todos solos:
// para que aparezca un auto nuevo alcanza con sumar su recorte a esa carpeta.
const archivos = require.context('../../assets/images/canje', false, /\.webp$/);
const RECORTES = Object.fromEntries(archivos.keys().map((ruta) => {
  const url = archivos(ruta);
  return [ruta.replace(/^\.\//, '').replace(/\.webp$/, ''), typeof url === 'string' ? url : url.default];
}));

// Orden del carrusel (a pedido: el Jimny GLX 3P primero, como en Destacados, y el Crosstrek
// cuarto), sin dos autos del mismo modelo ni del mismo color seguidos. Cada lugar es una foto:
// las versiones que la comparten van juntas. Un auto que no esté en esta lista va al final,
// del más barato al más caro.
const ORDEN = [
  'suzuki-jimny-glx-3p-at',
  'subaru-impreza-20-cvt-dynamic-es',
  'suzuki-across-gl-at',
  'subaru-crosstrek-limited-eyesight-awd',
  'suzuki-jimny-gl-3p-mt',
  'subaru-forester-25-awd-cvt-limited-es', // Forester Limited y XS
  'suzuki-swift-glx-at-hybrid', // Swift AT y MT
  'suzuki-jimny-glx-5p-mt', // Jimny 5P AT y MT
  'subaru-wrx-24t-awd-6mt',
  'suzuki-across-glx-at',
];

// Mientras carga la lista (o si la API falla), los cuatro primeros
const RESERVA = [
  ['suzuki-jimny-glx-3p-at', 'Suzuki', 'Jimny', 'GLX 3P AT'],
  ['subaru-impreza-20-cvt-dynamic-es', 'Subaru', 'Impreza', '2.0 CVT Dynamic ES'],
  ['suzuki-across-gl-at', 'Suzuki', 'Across', 'GL AT'],
  ['subaru-crosstrek-limited-eyesight-awd', 'Subaru', 'Crosstrek', 'Limited EyeSight AWD'],
].filter(([clave]) => RECORTES[clave])
  .map(([clave, marca, modelo, version]) => ({ clave, src: RECORTES[clave], marca, modelo, versiones: [version] }));

const PAUSA = 7000; // ms que queda cada auto antes de pasar al siguiente

const PASOS = [
  ['Lo cotizamos', 'con vos'],
  ['Lo revisamos', 'en el concesionario'],
  ['Lo descontamos', 'de tu 0km'],
];

const sinAnio = (slug = '') => slug.replace(/-\d{4}$/, '');
const normalizar = (t = '') => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// FORESTER → Forester, GLX AT HYBRID → GLX AT Hybrid (las siglas cortas quedan igual)
const nombreModelo = (m = '') => m.split(' ').map((p) => (/^[A-ZÁÉÍÓÚÑ]{4,}$/.test(p) ? p[0] + p.slice(1).toLowerCase() : p)).join(' ');

// Foto de un auto: la suya o, si no tiene, la de la versión más parecida del mismo modelo
// (el Forester XS usa la del Limited; el Swift MT, la del AT; el Jimny 5P AT, la del 5P MT)
const claveDe = (v) => sinAnio(v.slug || '') || normalizar(`${v.marca?.nombre || ''} ${v.modelo} ${v.version}`);
const prefijoComun = (a, b) => { let i = 0; while (i < a.length && a[i] === b[i]) i += 1; return i; };
const recorteDe = (v) => {
  const propio = claveDe(v);
  if (RECORTES[propio]) return propio;
  const modelo = normalizar(`${v.marca?.nombre || ''} ${v.modelo}`);
  const hermanos = Object.keys(RECORTES).filter((k) => k === modelo || k.startsWith(`${modelo}-`));
  return hermanos.sort((a, b) => prefijoComun(b, propio) - prefijoComun(a, propio))[0] || null;
};

// Un lugar del carrusel por foto: las versiones que comparten foto van juntas
const posicion = (clave) => (ORDEN.includes(clave) ? ORDEN.indexOf(clave) : ORDEN.length);
const armarAutos = (vehiculos) => {
  const grupos = new Map();
  vehiculos.forEach((v) => {
    const clave = recorteDe(v);
    if (!clave) return;
    const g = grupos.get(clave) || {
      clave, src: RECORTES[clave], marca: v.marca?.nombre || '', modelo: nombreModelo(v.modelo || ''),
      versiones: [], precio: Infinity,
    };
    const version = nombreModelo((v.version || '').trim());
    if (version && !g.versiones.includes(version)) g.versiones.push(version);
    g.precio = Math.min(g.precio, Number(v.precio) || Infinity);
    grupos.set(clave, g);
  });
  return [...grupos.values()].sort((a, b) => posicion(a.clave) - posicion(b.clave) || a.precio - b.precio);
};

// El foco vino del teclado (con el mouse no se frena el carrusel). Navegadores viejos sin :focus-visible → no.
const conTeclado = (el) => { try { return el.matches(':focus-visible'); } catch (e) { return false; } };

// marca (opcional): nombre de la marca para mostrar solo sus autos (páginas de Subaru / Suzuki)
function CarruselAutos({ marca }) {
  const raiz = useRef(null);
  const toque = useRef(null);
  const [vehiculos, setVehiculos] = useState(null);
  // actual: el auto en escena · anterior: el que se va · dir: 1 hacia adelante, -1 hacia atrás
  const [estado, setEstado] = useState({ actual: 0, anterior: null, dir: 1 });
  const [enPantalla, setEnPantalla] = useState(false);
  const [pausado, setPausado] = useState(false);

  // Todos los autos disponibles de la base
  useEffect(() => {
    let vivo = true;
    vehiculosApi.getAll({ disponible: 'true' })
      .then((res) => { if (vivo) setVehiculos(res.vehiculos || res.data || res || []); })
      .catch(() => { if (vivo) setVehiculos([]); });
    return () => { vivo = false; };
  }, []);
  const autos = useMemo(() => {
    const deLaMarca = (a) => !marca || (a.marca || '').toLowerCase() === marca.toLowerCase();
    const todos = Array.isArray(vehiculos) ? vehiculos : [];
    const lista = armarAutos(marca ? todos.filter((v) => deLaMarca({ marca: v.marca?.nombre })) : todos);
    if (lista.length) return lista;
    const reserva = RESERVA.filter(deLaMarca);
    return reserva.length ? reserva : RESERVA;
  }, [vehiculos, marca]);

  const total = autos.length;
  const actual = estado.actual < total ? estado.actual : 0;
  const anterior = estado.anterior != null && estado.anterior < total ? estado.anterior : null;
  const auto = autos[actual];
  // Pasa solo mientras se ve; se frena solo si se lo recorre con el teclado. Con "menos movimiento"
  // también pasa, pero con un fundido en lugar de deslizarse (canje.css).
  const pasaSolo = total > 1 && enPantalla && !pausado;

  const mover = (paso) => setEstado((s) => ({
    actual: (s.actual + paso + total) % total, anterior: s.actual, dir: paso > 0 ? 1 : -1,
  }));
  const irA = (i) => setEstado((s) => (i === s.actual ? s : { actual: i, anterior: s.actual, dir: i > s.actual ? 1 : -1 }));

  useEffect(() => {
    const el = raiz.current;
    if (!el || !('IntersectionObserver' in window)) { setEnPantalla(true); return undefined; }
    const io = new IntersectionObserver(([e]) => setEnPantalla(e.isIntersecting), { threshold: 0.35 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  // Cambio automático: el tiempo vuelve a empezar cada vez que cambia el auto (también al tocar una flecha)
  useEffect(() => {
    if (!pasaSolo) return undefined;
    const t = setTimeout(() => setEstado((s) => ({ actual: (s.actual + 1) % total, anterior: s.actual, dir: 1 })), PAUSA);
    return () => clearTimeout(t);
  }, [actual, pasaSolo, total]);

  // En el celular se puede deslizar con el dedo
  const alTocar = (e) => { toque.current = e.touches[0].clientX; };
  const alSoltar = (e) => {
    if (toque.current == null) return;
    const dx = e.changedTouches[0].clientX - toque.current;
    toque.current = null;
    if (total > 1 && Math.abs(dx) > 40) mover(dx < 0 ? 1 : -1);
  };

  // Solo se cargan las fotos del auto en escena, el que se va y los dos vecinos
  const cerca = (i) => i === actual || i === anterior || i === (actual + 1) % total || i === (actual - 1 + total) % total;

  return (
    <div
      ref={raiz}
      className={`dg-canje-carrusel${pasaSolo ? ' is-auto' : ''}`}
      role="region"
      aria-roledescription="carrusel"
      aria-label="Los 0km que te podés llevar con tu usado"
      onFocus={(e) => { if (conTeclado(e.target)) setPausado(true); }}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setPausado(false); }}
      style={{ '--dg-canje-pausa': `${PAUSA}ms` }}
    >
      <div className="dg-canje-escena" style={{ '--dir': estado.dir }} onTouchStart={alTocar} onTouchEnd={alSoltar}>
        <span className="dg-canje-piso" aria-hidden="true" />
        {autos.map((a, i) => (
          <div
            key={a.clave}
            className={`dg-canje-auto${i === actual ? ' is-activo' : ''}${i === anterior ? ' is-sale' : ''}`}
            role="group"
            aria-roledescription="auto"
            aria-label={`${i + 1} de ${total}: ${a.marca} ${a.modelo}`}
            aria-hidden={i !== actual}
          >
            {cerca(i) && (
              <img src={a.src} alt={`${a.marca} ${a.modelo} 0km`} loading="lazy" decoding="async" draggable="false" />
            )}
          </div>
        ))}
      </div>

      <div className="dg-canje-pie">
        <p className="dg-canje-nombre" aria-live={pasaSolo ? 'off' : 'polite'}>
          <small>Tu próximo 0km</small>
          <span key={`m${auto.clave}`}>{auto.marca} <strong>{auto.modelo}</strong></span>
          <em key={`v${auto.clave}`}>{auto.versiones.join(' · ')}</em>
        </p>
        {total > 1 && (
          <div className="dg-canje-controles">
            {total > 5 ? (
              <div className="dg-canje-contador" aria-hidden="true">
                <span>{String(actual + 1).padStart(2, '0')}<i> / {String(total).padStart(2, '0')}</i></span>
                <span className="dg-canje-barra"><i key={actual} /></span>
              </div>
            ) : (
              <div className="dg-canje-puntos">
                {autos.map((a, i) => (
                  <button
                    key={a.clave}
                    type="button"
                    className={`dg-canje-punto${i === actual ? ' is-activo' : ''}`}
                    onClick={() => irA(i)}
                    aria-label={`Ver ${a.marca} ${a.modelo}`}
                    aria-current={i === actual ? 'true' : undefined}
                  >
                    <i />
                  </button>
                ))}
              </div>
            )}
            <button type="button" className="dg-canje-flecha" onClick={() => mover(-1)} aria-label="Auto anterior">
              <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
            </button>
            <button type="button" className="dg-canje-flecha" onClick={() => mover(1)} aria-label="Auto siguiente">
              <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// listo: la intro del home ya terminó (antes de eso los pasos no se animan, porque no se verían)
export default function PlanCanje({ listo = true, marca }) {
  const [datos, setDatos] = useState({ marca: '', modelo: '', anio: '', km: '' });
  const set = (k) => (e) => setDatos((d) => ({ ...d, [k]: e.target.value }));

  // Los pasos se recorren solos (línea que avanza y círculos que se pintan) cuando quedan enteros en
  // pantalla, por encima del último 30 %; así la persona ya frenó y los ve. Al salir del todo de la
  // pantalla vuelven a empezar, para que se vea de nuevo cada vez que alguien llega a la sección.
  const pasosRef = useRef(null);
  const [pasosEnVista, setPasosEnVista] = useState(false);
  useEffect(() => {
    const el = pasosRef.current;
    if (!el || !('IntersectionObserver' in window)) { setPasosEnVista(true); return undefined; }
    const entra = new IntersectionObserver(([e]) => { if (e.isIntersecting) setPasosEnVista(true); },
      { rootMargin: '0px 0px -30% 0px', threshold: 0.95 });
    const sale = new IntersectionObserver(([e]) => { if (!e.isIntersecting) setPasosEnVista(false); }, { threshold: 0 });
    entra.observe(el);
    sale.observe(el);
    return () => { entra.disconnect(); sale.disconnect(); };
  }, []);
  const pasosVistos = listo && pasosEnVista;

  const enviar = (e) => {
    e.preventDefault();
    abrirWhatsApp(
      'Hola Aumacar! Quiero cotizar mi usado para entregarlo como parte de pago:\n'
      + `• Marca: ${datos.marca}\n• Modelo: ${datos.modelo}\n• Año: ${datos.anio}\n• Kilómetros: ${datos.km}`,
    );
    trackLeadWhatsapp({ modelo: `${datos.marca} ${datos.modelo}`, marca: '', origen: 'home_usados' });
  };

  return (
    <section id="usados" className="dg-section dg-section--tight">
      <div className="dg-container">
        <div className="dg-canje dg-reveal">
          <CarruselAutos marca={marca} />

          <div className="dg-canje-texto">
            <span className="dg-kicker">Cotizá tu usado</span>
            <h2 className="dg-h2 dg-canje-titulo">Entregá tu usado y llevate un 0km</h2>

            <ol ref={pasosRef} className={`dg-canje-pasos${pasosVistos ? ' is-visto' : ''}`}>
              {PASOS.map(([titulo, resto], i) => (
                <li key={titulo}>
                  <span className="dg-canje-num" aria-hidden="true">{i + 1}</span>
                  <strong>{titulo}</strong>
                  {resto && <span className="dg-canje-paso-texto">{resto}</span>}
                </li>
              ))}
            </ol>

            <form className="dg-canje-form" onSubmit={enviar}>
              <div className="dg-canje-campos">
                <label className="dg-canje-campo"><span>Marca</span>
                  <input required value={datos.marca} onChange={set('marca')} placeholder="Ej: Toyota" autoComplete="off" />
                </label>
                <label className="dg-canje-campo"><span>Modelo</span>
                  <input required value={datos.modelo} onChange={set('modelo')} placeholder="Ej: Corolla XEi" autoComplete="off" />
                </label>
                <label className="dg-canje-campo"><span>Año</span>
                  <input required type="number" inputMode="numeric" min="1980" max={new Date().getFullYear() + 1}
                    value={datos.anio} onChange={set('anio')} placeholder="2019" />
                </label>
                <label className="dg-canje-campo"><span>Kilómetros</span>
                  <input required type="number" inputMode="numeric" min="0" value={datos.km} onChange={set('km')} placeholder="65000" />
                </label>
              </div>
              <button type="submit" className="dg-btn dg-btn--gradient dg-btn--block dg-canje-enviar">
                <MessageCircle size={18} strokeWidth={2.2} aria-hidden="true" />
                Pedir cotización
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
