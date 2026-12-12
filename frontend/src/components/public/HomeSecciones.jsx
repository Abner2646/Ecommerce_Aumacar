// src/components/public/HomeSecciones.jsx
//
// Secciones comerciales del home (misma estética dg- de Home.jsx; estilos en styles/pages/homeDG.css):
//   Destacados · Financiación · Usados · Postventa · Ubicación · Preguntas frecuentes
// Todas las consultas terminan en WhatsApp con el mensaje ya escrito y quedan medidas en el Pixel.

import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight, Wrench, CalendarCheck, PackageCheck,
  MapPin, Navigation, Phone, ChevronDown,
} from 'lucide-react';
import { vehiculosApi } from '../../api/vehiculos.api';
import { trackContacto, trackLeadWhatsapp } from '../../services/analytics';

const WHATSAPP_NUMERO = '5492914277849';
const DIRECCION = 'Alvarado 802, B8000 Bahía Blanca, Buenos Aires';
const MAPS_URL = 'https://www.google.com/maps?q=Alvarado+802,+B8000+Bah%C3%ADa+Blanca,+Provincia+de+Buenos+Aires';
const MAPS_EMBED = 'https://www.google.com/maps?q=Alvarado+802,+B8000+Bah%C3%ADa+Blanca&z=17&output=embed';
const TELEFONO_URL = 'tel:+542914517000'; // fijo, el mismo que "Llamadas" en el footer
// Horarios confirmados: lunes a viernes 9 a 18, sábados 9 a 13
const HORARIOS = [
  { dia: 'Lunes a viernes', hora: '9:00 a 18:00' },
  { dia: 'Sábados', hora: '9:00 a 13:00' },
  { dia: 'Domingos', hora: 'Cerrado' },
];

const waLink = (texto) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
const abrirWhatsApp = (texto) => window.open(waLink(texto), '_blank', 'noopener,noreferrer');
const precioARS = (n) => `$${Number(n).toLocaleString('es-AR', { maximumFractionDigits: 0 })}`;
// Auto de la tarjeta grande de "Modelos más vendidos" (a pedido): el Jimny GLX 3P.
// Si no está en la lista, la grande es la del auto más caro.
const esDestacadoGrande = (v) => /jimny/i.test(v.modelo || '') && /glx *3p/i.test(v.version || '');
// Nombre del modelo con inicial mayúscula (FORESTER → Forester); siglas cortas y nombres con guion quedan igual
const nombreModelo = (m = '') => m.split(' ').map((p) => (/^[A-ZÁÉÍÓÚÑ]{4,}$/.test(p) ? p[0] + p.slice(1).toLowerCase() : p)).join(' ');

function Encabezado({ kicker, titulo, remate, bajada, dark = false }) {
  return (
    <div className={`dg-head dg-reveal ${dark ? 'dg-head--dark' : ''}`}>
      <span className={`dg-kicker ${dark ? 'dg-kicker--dark' : ''}`}>{kicker}</span>
      <h2 className={`dg-h2 ${dark ? 'dg-h2--dark' : ''}`}>
        {titulo} <span className="dg-accent-text">{remate}</span>
      </h2>
      {bajada && <p className={`dg-sub ${dark ? 'dg-sub--dark' : ''}`}>{bajada}</p>}
    </div>
  );
}

// Los destacados se usan también como opciones del simulador de financiación
export const useDestacados = () => {
  const [vehiculos, setVehiculos] = useState([]);
  const [cargando, setCargando] = useState(true);
  useEffect(() => {
    let vivo = true;
    vehiculosApi.getAll({ destacado: 'true', disponible: 'true' })
      .then((res) => { if (vivo) setVehiculos(res.vehiculos || []); })
      .catch((err) => console.error('Error al obtener destacados:', err))
      .finally(() => { if (vivo) setCargando(false); });
    return () => { vivo = false; };
  }, []);
  return { vehiculos, cargando };
};

/* ─────────────────────── Modelos destacados ─────────────────────── */
// En la home: los más vendidos. En la página de una marca: todos sus modelos, con otro título,
// y el cartel "Más vendido" solo en los que lo son (cartelSoloDestacados).
export function Destacados({
  vehiculos, cargando, id = 'destacados', kicker = 'Los más elegidos', titulo = 'Modelos', remate = 'más vendidos', cartelSoloDestacados = false, parejo = false,
}) {
  // Carrusel del celular: qué tarjeta se está viendo (para el contador "01 — 07")
  const carruselRef = useRef(null);
  const [actual, setActual] = useState(0);
  const alDeslizar = () => {
    const el = carruselRef.current;
    const primera = el?.firstElementChild;
    if (!el || !primera) return;
    const paso = primera.getBoundingClientRect().width + parseFloat(getComputedStyle(el).columnGap || 0);
    setActual(Math.max(0, Math.min(el.children.length - 1, Math.round(el.scrollLeft / paso))));
  };
  // Aparición: todas las tarjetas juntas (en cascada) cuando la grilla empieza a entrar
  // en pantalla, en lugar de fila por fila. La clase se pone directo en el DOM para que
  // un re-render de React no la borre.
  useEffect(() => {
    const el = carruselRef.current;
    if (!el || vehiculos.length === 0) return undefined;
    if (!('IntersectionObserver' in window)) { el.classList.add('dg-cars-bento--visible'); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('dg-cars-bento--visible'); io.disconnect(); }
    }, { rootMargin: '0px 0px -12% 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [vehiculos.length]);
  if (!cargando && vehiculos.length === 0) return null;
  // Bento: de mayor a menor precio; el primero va grande y los demás chicos al lado.
  // Excepción: el Jimny GLX 3P siempre va primero (en la grande).
  const orden = [...vehiculos].sort((a, b) => (Number(b.precio) || 0) - (Number(a.precio) || 0));
  const iGrande = orden.findIndex(esDestacadoGrande);
  if (iGrande > 0) orden.unshift(orden.splice(iGrande, 1)[0]);
  return (
    <section id={id} className="dg-section">
      <div className="dg-container">
        <Encabezado
          kicker={kicker}
          titulo={titulo}
          remate={remate}
        />
        {/* Bento: el más caro grande y el resto en grilla, todos a la vista.
            En el celular es un carrusel de a una tarjeta (sin barra), con contador. */}
        <div className={`dg-cars-bento ${parejo ? 'dg-cars-bento--parejo' : ''}`} ref={carruselRef} onScroll={alDeslizar}>
          {cargando && vehiculos.length === 0 && Array.from({ length: 7 }).map((_, i) => (
            <div key={i} className={`dg-car-card dg-car-card--skeleton ${i === 0 && !parejo ? 'dg-car-card--principal' : ''}`} aria-hidden="true" />
          ))}
          {orden.map((v, i) => {
            const foto = v.imagenes?.find((im) => im.esPrincipal)?.url || v.imagenes?.[0]?.url;
            return (
              <Link
                key={v.id}
                to={`/vehiculo/${v.slug}`}
                className={`dg-car-card ${i === 0 && !parejo ? 'dg-car-card--principal' : ''}`}
                style={{ '--d': `${Math.min(i, 6) * 0.07}s` }}
              >
                <div className="dg-car-media">
                  {foto && <img src={foto} alt={v.modelo} decoding="async" />}
                  <span className="dg-car-top">
                    {(!cartelSoloDestacados || v.destacado)
                      ? <span className="dg-car-badge"><i aria-hidden="true"></i>Más vendido</span>
                      : <span />}
                    {v.marca?.nombre && <span className="dg-car-brand">{v.marca.nombre}</span>}
                  </span>
                </div>
                <div className="dg-car-body">
                  <h3 className="dg-car-title">{nombreModelo(v.modelo)}</h3>
                  <p className="dg-car-version">{v.version || v.categoria || ''}</p>
                  <div className="dg-car-foot">
                    <span>
                      <span className="dg-car-from">Desde</span>
                      <span className="dg-car-price">{v.precio ? precioARS(v.precio) : 'Consultar'}</span>
                    </span>
                    <span className="dg-car-cta" aria-hidden="true">Ver detalles</span>
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
        {orden.length > 1 && (
          <div className="dg-cars-contador" aria-hidden="true">
            <span>{String(actual + 1).padStart(2, '0')} — {String(orden.length).padStart(2, '0')}</span>
            <span className="dg-cars-contador-barra"><span style={{ width: `${((actual + 1) / orden.length) * 100}%` }}></span></span>
          </div>
        )}
      </div>
    </section>
  );
}

/* ─────────────────────── Financiación ─────────────────────── */
// Video de fondo: se carga y reproduce solo cuando el bloque está en pantalla
const useVideoEnPantalla = () => {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return undefined;
    if (!('IntersectionObserver' in window)) { v.play().catch(() => {}); return undefined; }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { v.preload = 'auto'; v.play().catch(() => {}); } else v.pause();
    }, { rootMargin: '200px 0px' });
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return ref;
};

// Financiación "F01 · Simulador con barras": video de fondo, texto a la izquierda y un panel
// de vidrio con el modelo, el anticipo y las cuotas en barras deslizables. Muestra el monto a
// financiar (precio × lo que no se adelanta); la cuota la confirma un asesor según el plan,
// así que no se inventan tasas. "Quiero esta propuesta" abre WhatsApp con todo escrito.
// Video de fondo: el video de presentación de Subaru completo (el Impreza en la ruta)
const FIN_VIDEO = 'https://res.cloudinary.com/domckqidv/video/upload/w_1600,f_auto,q_auto/v1776876107/marcas/presentacion/vapvat7eljjsydmquid6.mp4';
const FIN_POSTER = 'https://res.cloudinary.com/domckqidv/video/upload/so_8p,w_1600,f_auto,q_auto/v1776876107/marcas/presentacion/vapvat7eljjsydmquid6.jpg';
const CUOTAS = [12, 18, 24, 36]; // de 12 a 36 cuotas

// video/poster opcionales: la página de marca pasa el mismo video de su portada
export function Financiacion({ video = FIN_VIDEO, poster = FIN_POSTER } = {}) {
  const videoRef = useVideoEnPantalla();
  const [modeloIdx, setModeloIdx] = useState(-1); // -1: todavía no lo decidió
  // Todos los vehículos disponibles de la base (no solo los destacados)
  const [vehiculos, setVehiculos] = useState([]);
  useEffect(() => {
    let vivo = true;
    vehiculosApi.getAll({ disponible: 'true' })
      .then((res) => { if (vivo) setVehiculos(res.vehiculos || res.data || res || []); })
      .catch(() => {});
    return () => { vivo = false; };
  }, []);
  const [anticipo, setAnticipo] = useState(40); // %
  const [cuotaIdx, setCuotaIdx] = useState(2); // 24 cuotas por defecto

  // Cada vehículo disponible (modelo + versión), ordenado por marca, modelo y precio
  const modelos = (Array.isArray(vehiculos) ? vehiculos : [])
    .map((v) => ({
      marca: v.marca?.nombre || 'Otras',
      modelo: nombreModelo(v.modelo || ''),
      version: (v.version || '').trim(),
      etiqueta: `${v.marca?.nombre || ''} ${nombreModelo(v.modelo || '')} ${(v.version || '').trim()}`.replace(/\s+/g, ' ').trim(),
      precio: Number(v.precio) || 0,
    }))
    .sort((a, b) => a.marca.localeCompare(b.marca) || a.etiqueta.localeCompare(b.etiqueta) || a.precio - b.precio);
  const marcas = [...new Set(modelos.map((mo) => mo.marca))];

  // Desplegable propio (el nativo no se puede estilizar): se cierra con Escape o tocando afuera
  const [listaAbierta, setListaAbierta] = useState(false);
  const selectorRef = useRef(null);
  useEffect(() => {
    if (!listaAbierta) return undefined;
    const fuera = (e) => { if (!selectorRef.current?.contains(e.target)) setListaAbierta(false); };
    const tecla = (e) => { if (e.key === 'Escape') setListaAbierta(false); };
    document.addEventListener('pointerdown', fuera);
    document.addEventListener('keydown', tecla);
    return () => { document.removeEventListener('pointerdown', fuera); document.removeEventListener('keydown', tecla); };
  }, [listaAbierta]);
  const elegir = (i) => { setModeloIdx(i); setListaAbierta(false); };
  const m = modelos[modeloIdx];
  const cuotas = CUOTAS[cuotaIdx];
  const monto = m?.precio ? Math.round(m.precio * (1 - anticipo / 100)) : null;

  const enviar = () => {
    abrirWhatsApp(
      `Hola Aumacar! Quiero financiar ${m ? `un ${m.etiqueta}` : 'un 0km'}. ` +
      `Tengo un anticipo de aprox. el ${anticipo}% y me interesa pagar el resto en ${cuotas} cuotas. ¿Qué opciones tienen?`
    );
    trackLeadWhatsapp({ modelo: m?.etiqueta || 'un 0km', marca: '', origen: 'home_financiacion' });
  };

  return (
    <section id="financiacion" className="dg-section dg-section--tight">
      <div className="dg-container">
        <div className="dg-f01 dg-reveal">
          <video ref={videoRef} className="dg-f01-video" src={video} poster={poster}
            muted loop playsInline preload="none" aria-hidden="true" />
          <div className="dg-f01-velo" aria-hidden="true"></div>

          <div className="dg-f01-in">
            <div className="dg-f01-txt">
              <span className="dg-kicker dg-kicker--dark">Financiación</span>
              {/* R09 · Título protagonista: el título grande en dos líneas y la bajada (sin puntos) */}
              <h2 className="dg-h2 dg-h2--dark dg-h2--left dg-f01-titulo">Tu 0km{' '}<br />en <span className="dg-accent-text">cuotas</span></h2>
              <p className="dg-sub dg-sub--dark dg-sub--left">
                Contanos qué modelo te interesa y cómo te gustaría pagarlo. Un asesor te muestra las
                opciones de financiación disponibles para tu caso.
              </p>
            </div>

            <form className="dg-f01-panel" onSubmit={(e) => { e.preventDefault(); enviar(); }}>
              <div className="dg-f01-campo" ref={selectorRef}>
                <span className="dg-f01-lb" id="f01-modelo-lb">Modelo</span>
                <div className={`dg-f01-sel ${listaAbierta ? 'is-abierta' : ''}`}>
                  <button type="button" className="dg-f01-sel-btn" aria-haspopup="listbox" aria-expanded={listaAbierta}
                    aria-labelledby="f01-modelo-lb" onClick={() => setListaAbierta((a) => !a)}>
                    {m ? (
                      <span className="dg-f01-sel-val"><b>{m.marca} {m.modelo}</b><small>{m.version}</small></span>
                    ) : <span className="dg-f01-sel-val"><b>Todavía no lo decidí</b></span>}
                    <ChevronDown size={18} aria-hidden="true" className="dg-f01-sel-chev" />
                  </button>
                  {listaAbierta && (
                    <div className="dg-f01-lista" role="listbox" aria-labelledby="f01-modelo-lb" data-lenis-prevent>
                      <button type="button" role="option" aria-selected={modeloIdx === -1}
                        className={`dg-f01-op ${modeloIdx === -1 ? 'is-on' : ''}`} onClick={() => elegir(-1)}>
                        <span><b>Todavía no lo decidí</b><small>Te asesoramos para elegir</small></span>
                      </button>
                      {marcas.map((ma) => (
                        <div key={ma} role="group" aria-label={ma}>
                          <div className="dg-f01-grupo">{ma}</div>
                          {modelos.map((mo, i) => (mo.marca === ma ? (
                            <button key={`${mo.etiqueta}-${i}`} type="button" role="option" aria-selected={modeloIdx === i}
                              className={`dg-f01-op ${modeloIdx === i ? 'is-on' : ''}`} onClick={() => elegir(i)}>
                              <span><b>{mo.modelo}</b><small>{mo.version}</small></span>
                              {mo.precio > 0 && <em>{precioARS(mo.precio)}</em>}
                            </button>
                          ) : null))}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <label className="dg-f01-campo">
                <span className="dg-f01-fila"><span className="dg-f01-lb">Anticipo</span><b>{anticipo}%</b></span>
                <input type="range" min="30" max="90" step="10" value={anticipo}
                  onChange={(e) => setAnticipo(Number(e.target.value))}
                  style={{ '--v': `${((anticipo - 30) / 60) * 100}%` }} aria-valuetext={`${anticipo}% de anticipo`} />
              </label>

              <label className="dg-f01-campo">
                <span className="dg-f01-fila"><span className="dg-f01-lb">Cuotas</span><b>{cuotas}</b></span>
                <input type="range" min="0" max={CUOTAS.length - 1} step="1" value={cuotaIdx}
                  onChange={(e) => setCuotaIdx(Number(e.target.value))}
                  style={{ '--v': `${(cuotaIdx / (CUOTAS.length - 1)) * 100}%` }} aria-valuetext={`${cuotas} cuotas`} />
              </label>

              <div className="dg-f01-res">
                <div>
                  <span className="dg-f01-lb">{monto ? 'Monto a financiar' : 'Tu plan'}</span>
                  <b className="dg-f01-monto">{monto ? precioARS(monto) : `${cuotas} cuotas`}</b>
                  <small>{monto ? `en ${cuotas} cuotas · la cuota te la confirma un asesor` : 'Elegí un modelo para ver el monto'}</small>
                </div>
                <button type="submit" className="dg-f01-btn">Quiero esta propuesta</button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}

/* Usados: el Plan canje está en PlanCanje.jsx (sobre blanco, con carrusel de 0km) */

/* ─────────────────────── Postventa ─────────────────────── */
const SERVICIOS = [
  { Icon: CalendarCheck, titulo: 'Turnos de service', texto: 'Mantenimiento oficial con el plan de cada marca, para conservar la garantía.', msg: 'Hola Aumacar! Quiero sacar un turno para el service de mi auto.' },
  { Icon: PackageCheck, titulo: 'Repuestos originales', texto: 'Repuestos y accesorios originales Subaru y Suzuki, con garantía de fábrica.', msg: 'Hola Aumacar! Quiero consultar por un repuesto original.' },
  { Icon: Wrench, titulo: 'Taller especializado', texto: 'Técnicos capacitados por fábrica y herramientas de diagnóstico oficiales.', msg: 'Hola Aumacar! Quiero consultar por el taller.' },
];

export function Postventa() {
  return (
    <section id="postventa" className="dg-section dg-section--tight">
      <div className="dg-container">
        <Encabezado
          kicker="Postventa"
          titulo="Te acompañamos después de"
          remate="la compra"
          bajada="Service oficial, repuestos originales y un taller que conoce tu auto."
        />
        <div className="dg-service-grid">
          {SERVICIOS.map(({ Icon, titulo, texto, msg }, i) => (
            <a
              key={titulo}
              href={waLink(msg)}
              target="_blank"
              rel="noopener noreferrer"
              className="dg-service-card dg-reveal"
              style={{ transitionDelay: `${i * 0.08}s` }}
              onClick={() => trackContacto('whatsapp', 'home_postventa')}
            >
              <span className="dg-service-icon" aria-hidden="true"><Icon size={22} strokeWidth={1.8} /></span>
              <h3 className="dg-service-title">{titulo}</h3>
              <p className="dg-service-text">{texto}</p>
              <span className="dg-service-link">
                Consultar <ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────── Ubicación ─────────────────────── */
// Horario en minutos desde las 0:00 por día de la semana (0 = domingo). Es el mismo dato que HORARIOS:
// si cambia uno, cambiar el otro (el estado "Abierto ahora" sale de acá).
const HORARIO_DIAS = { 0: null, 1: [540, 1080], 2: [540, 1080], 3: [540, 1080], 4: [540, 1080], 5: [540, 1080], 6: [540, 780] };
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const hhmm = (min) => `${Math.floor(min / 60)}:${String(min % 60).padStart(2, '0')}`;
// Día y hora de Bahía Blanca, sin importar la zona horaria de quien visita
const ahoraEnBahia = () => {
  const partes = new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(new Date());
  const valor = (tipo) => partes.find((p) => p.type === tipo)?.value;
  return {
    dia: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(valor('weekday')),
    min: Number(valor('hour')) * 60 + Number(valor('minute')),
  };
};
// Estado en vivo: abierto, cierra pronto (última hora) o cerrado, con cuándo abre
const estadoLocal = ({ dia, min }) => {
  const hoy = HORARIO_DIAS[dia];
  if (hoy && min >= hoy[0] && min < hoy[1]) {
    return hoy[1] - min <= 60
      ? { tono: 'pronto', texto: `Cierra pronto · a las ${hhmm(hoy[1])}` }
      : { tono: 'abierto', texto: `Abierto ahora · cierra a las ${hhmm(hoy[1])}` };
  }
  if (hoy && min < hoy[0]) return { tono: 'cerrado', texto: `Cerrado · abre hoy a las ${hhmm(hoy[0])}` };
  for (let i = 1; i <= 7; i += 1) {
    const d = (dia + i) % 7;
    if (HORARIO_DIAS[d]) {
      return { tono: 'cerrado', texto: `Cerrado · abre ${i === 1 ? 'mañana' : `el ${DIAS[d]}`} a las ${hhmm(HORARIO_DIAS[d][0])}` };
    }
  }
  return { tono: 'cerrado', texto: 'Cerrado' };
};
// Fila de HORARIOS que corresponde a hoy: lunes a viernes, sábados o domingos
const filaDeHoy = (dia) => {
  if (dia === 0) return 2;
  return dia === 6 ? 1 : 0;
};

export function Ubicacion() {
  const [ahora, setAhora] = useState(ahoraEnBahia);
  useEffect(() => {
    const t = setInterval(() => setAhora(ahoraEnBahia()), 60000);
    return () => clearInterval(t);
  }, []);
  const estado = estadoLocal(ahora);
  const hoy = filaDeHoy(ahora.dia);
  return (
    <section id="ubicacion" className="dg-section dg-section--tight">
      <div className="dg-container">
        {/* Ficha con estado en vivo y el horario de hoy resaltado; a la derecha, el mapa real de Google a color */}
        <div className="dg-map-block dg-reveal">
          <div className="dg-map-info">
            <span className={`dg-map-estado dg-map-estado--${estado.tono}`}>
              <i aria-hidden="true"></i>{estado.texto}
            </span>
            <h2 className="dg-h2 dg-h2--left">
              Te esperamos en <span className="dg-accent-text">Bahía Blanca</span>
            </h2>
            <div className="dg-map-row">
              <span className="dg-map-ico" aria-hidden="true"><MapPin size={18} strokeWidth={2.2} /></span>
              <span>{DIRECCION}</span>
            </div>
            <dl className="dg-hours">
              {HORARIOS.map(({ dia, hora }, i) => (
                <div key={dia} className={i === hoy ? 'es-hoy' : undefined}>
                  <dt>{dia}{i === hoy && <span className="dg-hours-hoy">Hoy</span>}</dt>
                  <dd>{hora}</dd>
                </div>
              ))}
            </dl>
            <div className="dg-map-btns">
              <a href={MAPS_URL} target="_blank" rel="noopener noreferrer"
                className="dg-map-btn dg-map-btn--ir" onClick={() => trackContacto('mapa', 'home_ubicacion')}>
                <Navigation size={16} strokeWidth={2.2} aria-hidden="true" />
                Cómo llegar
              </a>
              <a href={TELEFONO_URL} className="dg-map-btn dg-map-btn--tel"
                onClick={() => trackContacto('telefono', 'home_ubicacion')}>
                <Phone size={16} strokeWidth={2.2} aria-hidden="true" />
                Llamar
              </a>
            </div>
          </div>
          {/* Mapa trabado (no se arrastra ni hace zoom) para que el pin rojo quede siempre en
              Alvarado 802; al tocarlo se abre la ubicación en Google Maps */}
          <a className="dg-map-frame" href={MAPS_URL} target="_blank" rel="noopener noreferrer"
            aria-label="Abrir la ubicación de Aumacar en Google Maps" onClick={() => trackContacto('mapa', 'home_ubicacion_mapa')}>
            <iframe title="Mapa de Aumacar en Alvarado 802, Bahía Blanca" src={MAPS_EMBED} loading="lazy" referrerPolicy="no-referrer-when-downgrade" tabIndex={-1} />
            {/* El mapa va en blanco y negro (filtro) y Google no deja colorear solo su pin:
                dibujamos uno rojo encima, en el mismo lugar (el centro del mapa) */}
            <svg className="dg-map-pin" viewBox="0 0 28 40" aria-hidden="true">
              <path d="M14 0C6.3 0 0 6.2 0 13.9 0 24.3 14 40 14 40s14-15.7 14-26.1C28 6.2 21.7 0 14 0Z" fill="#DC0000" />
              <circle cx="14" cy="14" r="5" fill="#8E0000" />
            </svg>
          </a>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────── Preguntas frecuentes ─────────────────────── */
const FAQS = [
  { q: '¿Venden a clientes de otras ciudades?', a: 'Sí. Podés hacer toda la consulta por WhatsApp y coordinamos la entrega. Muchos clientes de la zona y del sur del país compran con nosotros.' },
  { q: '¿Qué necesito para financiar mi 0km?', a: 'En general DNI, comprobante de ingresos y un anticipo. Un asesor te indica las opciones según tu perfil y el modelo que elijas.' },
  { q: '¿Toman mi usado como parte de pago?', a: 'Sí, recibimos usados de cualquier marca. Completá el formulario de cotización y te damos un valor estimado; la tasación final se hace al revisar el auto.' },
  { q: '¿Cuánto tarda la entrega?', a: 'Depende del modelo y del color. Las unidades en stock se entregan en pocos días una vez completada la documentación; si hay que pedirla a fábrica te informamos el plazo.' },
  { q: '¿El service lo puedo hacer con ustedes?', a: 'Sí, contamos con taller oficial y repuestos originales, para que tu auto mantenga la garantía de fábrica.' },
  { q: '¿Puedo probar el auto antes de comprarlo?', a: 'Sí, coordiná un test drive por WhatsApp y te esperamos en el concesionario.' },
];

export function Faq() {
  const [abierta, setAbierta] = useState(0);
  return (
    <section id="faq" className="dg-section dg-section--tight">
      <div className="dg-container dg-container--narrow">
        <Encabezado kicker="Preguntas frecuentes" titulo="Lo que más nos" remate="consultan" />
        <div className="dg-faq dg-reveal">
          {FAQS.map(({ q, a }, i) => {
            const open = abierta === i;
            return (
              <div key={q} className={`dg-faq-item ${open ? 'is-open' : ''}`}>
                <button type="button" className="dg-faq-q" aria-expanded={open}
                  aria-controls={`faq-${i}`} onClick={() => setAbierta(open ? -1 : i)}>
                  <span>{q}</span>
                  <ChevronDown size={20} aria-hidden="true" className="dg-faq-chev" />
                </button>
                <div id={`faq-${i}`} className="dg-faq-a" role="region">
                  <div><p>{a}</p></div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
