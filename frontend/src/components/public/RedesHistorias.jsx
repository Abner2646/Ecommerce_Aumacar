// src/components/public/RedesHistorias.jsx
//
// "Seguinos en redes" con historias, adaptado de la sección de redes de Panthera a la estética dg- de Aumacar.
// A la izquierda: círculos tipo historia (aro con el degradado de la marca), titular y botones a Instagram y Facebook.
// A la derecha: un celular que reproduce la historia activa, con barras de progreso por segmento.
//
// - "Novedades": el video de portada, recortado vertical por Cloudinary (g_auto no está disponible para video: g_center).
// - Un círculo por modelo destacado (sin repetir modelo): sus fotos pasan como segmentos, con un zoom lento.
// - Pasa sola a la siguiente historia; tocar a la izquierda/derecha del celular retrocede/avanza.
// - Solo corre mientras la sección está en pantalla y la pestaña visible (no gasta batería ni datos fuera de vista).
// Estilos: styles/pages/homeDG.css (bloque "Seguinos en redes", prefijo dg-redes).

import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import symbolLight from '../../assets/images/symbol-aumacar-light.png';
import { trackContacto } from '../../services/analytics';

const INSTAGRAM_URL = 'https://www.instagram.com/subarusuzukibahia';
const FACEBOOK_URL = 'https://www.facebook.com/subarusuzukibahia';
const USUARIO = '@subarusuzukibahia';

// Todas las historias son reels propios del concesionario, subidos a public/videos.
// Historia con un video subido al propio sitio (public/videos/<archivo>.mp4 + portada .jpg y círculo)
const historiaLocal = ({ id, nombre, link, archivo }) => ({
  id,
  nombre,
  link,
  video: `/videos/${archivo}.mp4`,
  poster: `/videos/${archivo}.jpg`,
  circuloVideo: `/videos/${archivo}-circulo.mp4`, // versión chica (240 px, 8 s): fluida en el círculo
  circulo: `/videos/${archivo}-circulo.jpg`,
});

const DURACION_FOTO = 4500; // ms por foto (solo si un video no carga y queda su imagen)

const HISTORIAS = [
  historiaLocal({ id: 'novedades', nombre: 'Novedades', archivo: 'novedades-impreza' }), // reel del Subaru Impreza
  // Reels propios (en public/videos): Subaru Outback y Suzuki Across
  historiaLocal({ id: 'subaru', nombre: 'Subaru', link: '/marca/subaru', archivo: 'subaru-outback' }),
  historiaLocal({ id: 'suzuki', nombre: 'Suzuki', link: '/marca/suzuki', archivo: 'suzuki-across' }),
  historiaLocal({ id: 'postventa', nombre: 'Postventa', archivo: 'postventa' }),
  historiaLocal({ id: 'aumacar', nombre: 'Aumacar', archivo: 'aumacar' }), // el concesionario (Alvarado 802)
];

const IconoInstagram = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" strokeWidth="1.8" />
    <circle cx="17.2" cy="6.8" r="1.1" fill="currentColor" />
  </svg>
);

const IconoFacebook = () => (
  <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
    <path fill="currentColor" d="M13.5 21v-7.6h2.6l.4-3h-3V8.5c0-.9.3-1.5 1.5-1.5h1.6V4.3c-.3 0-1.2-.1-2.3-.1-2.3 0-3.9 1.4-3.9 4v2.2H7.8v3h2.6V21h3.1z" />
  </svg>
);

export default function RedesHistorias({ vehiculos = [] }) {
  // En el celular van 4 historias (sin "Novedades"), para que entren justas en una fila
  const [esCelu] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 639px)').matches);
  const historias = esCelu ? HISTORIAS.filter((x) => x.id !== 'novedades') : HISTORIAS;
  // El celular arranca mostrando la historia de Suzuki (después sigue el orden normal)
  const [actual, setActual] = useState(() => Math.max(0, historias.findIndex((x) => x.id === 'suzuki')));
  const [segmento, setSegmento] = useState(0);
  const [videoFallo, setVideoFallo] = useState(false);
  const [visible, setVisible] = useState(false);

  const seccionRef = useRef(null);
  const circulosRef = useRef(null);
  const videoRef = useRef(null);
  const barrasRef = useRef([]);
  const frameRef = useRef(null);

  const h = historias[actual] || historias[0];
  const esVideo = !!h.video && !videoFallo;
  const segmentos = esVideo ? 1 : (h.fotos?.length || 1);

  // Navegación entre historias y segmentos
  const ir = useCallback((i) => {
    setActual((i + historias.length) % historias.length);
    setSegmento(0);
  }, [historias.length]);

  const siguiente = useCallback(() => {
    if (!esVideo && segmento < segmentos - 1) setSegmento((s) => s + 1);
    else ir(actual + 1);
  }, [esVideo, segmento, segmentos, actual, ir]);

  const anterior = useCallback(() => {
    if (!esVideo && segmento > 0) setSegmento((s) => s - 1);
    else ir(actual - 1);
  }, [esVideo, segmento, actual, ir]);

  // Si cambian los destacados y la historia actual ya no existe, volver a la primera
  useEffect(() => { if (actual >= historias.length) ir(0); }, [actual, historias.length, ir]);

  // Visible solo con la sección en pantalla y la pestaña al frente
  useEffect(() => {
    const el = seccionRef.current;
    if (!el) return undefined;
    let enPantalla = false;
    const actualizar = () => setVisible(enPantalla && !document.hidden);
    const io = new IntersectionObserver(([e]) => { enPantalla = e.isIntersecting; actualizar(); }, { threshold: 0.25 });
    io.observe(el);
    document.addEventListener('visibilitychange', actualizar);
    return () => { io.disconnect(); document.removeEventListener('visibilitychange', actualizar); };
  }, []);

  // Avance de la barra del segmento actual (se escribe directo en el DOM: sin re-render por cuadro)
  useEffect(() => {
    barrasRef.current.forEach((b, i) => {
      if (b) b.style.transform = `scaleX(${i < segmento ? 1 : 0})`;
    });
    if (!visible) {
      videoRef.current?.pause();
      return undefined;
    }

    const barra = barrasRef.current[segmento];
    let inicio = null;
    const video = videoRef.current;
    if (esVideo && video) {
      video.muted = true;
      const pr = video.play();
      if (pr?.catch) pr.catch(() => {});
    }

    const paso = (t) => {
      let p;
      if (esVideo && video) {
        p = video.duration ? video.currentTime / video.duration : 0;
      } else {
        if (inicio === null) inicio = t;
        p = Math.min((t - inicio) / DURACION_FOTO, 1);
        if (p >= 1) { siguiente(); return; }
      }
      if (barra) barra.style.transform = `scaleX(${p})`;
      frameRef.current = requestAnimationFrame(paso);
    };
    frameRef.current = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(frameRef.current);
  }, [actual, segmento, esVideo, visible, siguiente]);

  // Videos dentro de los círculos: se reproducen solo mientras la sección se ve
  useEffect(() => {
    const vids = circulosRef.current?.querySelectorAll('video') || [];
    vids.forEach((v) => {
      if (visible) { v.muted = true; v.preload = 'auto'; const pr = v.play(); if (pr?.catch) pr.catch(() => {}); } else v.pause();
    });
  }, [visible, historias]);

  // Al cambiar de historia, centrar su círculo en la fila (en celular la fila se desliza)
  useEffect(() => {
    const fila = circulosRef.current;
    const boton = fila?.children[actual];
    if (!fila || !boton || fila.scrollWidth <= fila.clientWidth) return;
    fila.scrollTo({ left: boton.offsetLeft - (fila.clientWidth - boton.offsetWidth) / 2, behavior: 'smooth' });
  }, [actual]);

  const fotoActual = !esVideo ? h.fotos?.[segmento] : null;

  return (
    <section ref={seccionRef} id="redes" className="dg-section dg-section--tight dg-redes" aria-label="Seguinos en redes">
      <div className="dg-container">
        <div className="dg-redes-panel">
          <div className="dg-redes-texto dg-reveal">
            <div className="dg-redes-circulos" ref={circulosRef} role="tablist" aria-label="Historias">
              {historias.map((x, i) => (
                <button
                  key={x.id}
                  type="button"
                  role="tab"
                  aria-selected={i === actual}
                  aria-label={`Historia: ${x.nombre}`}
                  className={`dg-redes-circ ${i === actual ? 'is-activo' : ''}`}
                  onClick={() => ir(i)}
                >
                  <span className="dg-redes-aro">
                    <span className="dg-redes-aro-in">
                      <img src={x.circulo} alt="" loading="lazy" decoding="async" width="80" height="80" />
                      {x.circuloVideo && (
                        <video
                          className="dg-redes-circ-video"
                          src={x.circuloVideo}
                          muted
                          loop
                          playsInline
                          preload="none"
                          tabIndex={-1}
                          aria-hidden="true"
                          onPlaying={(e) => e.currentTarget.classList.add('is-reproduce')}
                          onError={(e) => { e.currentTarget.hidden = true; }}
                        />
                      )}
                    </span>
                  </span>
                  <span className="dg-redes-nombre">{x.nombre}</span>
                </button>
              ))}
            </div>

            <h2 className="dg-h2">
              Seguinos en <span className="dg-accent-text">redes</span>
            </h2>
            <p className="dg-sub">Lanzamientos, unidades nuevas, entregas y promos de Subaru y Suzuki, todos los días.</p>

            <div className="dg-redes-botones">
              <a
                className="dg-btn dg-btn--gradient"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContacto('instagram', 'home_redes')}
              >
                <IconoInstagram />
                Seguir en Instagram
              </a>
              <a
                className="dg-btn dg-btn--borde"
                href={FACEBOOK_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackContacto('facebook', 'home_redes')}
              >
                <IconoFacebook />
                Seguir en Facebook
              </a>
            </div>
          </div>

          <div className="dg-redes-celu dg-reveal">
            <div className="dg-redes-pantalla">
              <span className="dg-redes-isla" aria-hidden="true" />

              {/* Medio: video o foto con zoom lento (la key reinicia la animación en cada cambio) */}
              {esVideo ? (
                <video
                  key={h.id}
                  ref={videoRef}
                  className="dg-redes-medio"
                  src={h.video}
                  poster={h.poster}
                  muted
                  playsInline
                  preload="metadata"
                  onEnded={siguiente}
                  onError={() => setVideoFallo(true)}
                />
              ) : (
                <img
                  key={`${h.id}-${segmento}`}
                  className="dg-redes-medio dg-redes-medio--foto"
                  src={fotoActual || h.poster}
                  alt={h.marca ? `${h.marca} ${h.nombre}` : h.nombre}
                  decoding="async"
                />
              )}
              <span className="dg-redes-velo" aria-hidden="true" />

              {/* Barras de progreso, una por segmento */}
              <div className="dg-redes-barras" aria-hidden="true">
                {Array.from({ length: segmentos }).map((_, i) => (
                  <span key={`${h.id}-${i}`}><i ref={(el) => { barrasRef.current[i] = el; }} /></span>
                ))}
              </div>

              {/* Cabecera tipo historia */}
              <div className="dg-redes-cabecera">
                <span className="dg-redes-avatar"><img src={symbolLight} alt="" /></span>
                <span className="dg-redes-quien">
                  <strong>{USUARIO.replace('@', '')}</strong>
                  <span>{h.marca ? `${h.marca} · ${h.nombre}` : h.nombre}</span>
                </span>
              </div>

              {/* Zonas táctiles: retroceder / avanzar */}
              <button type="button" className="dg-redes-zona dg-redes-zona--prev" onClick={anterior} aria-label="Historia anterior">
                <ChevronLeft size={22} strokeWidth={2.4} aria-hidden="true" />
              </button>
              <button type="button" className="dg-redes-zona dg-redes-zona--next" onClick={siguiente} aria-label="Historia siguiente">
                <ChevronRight size={22} strokeWidth={2.4} aria-hidden="true" />
              </button>

              {/* Pie: link al modelo o al perfil */}
              <div className="dg-redes-pie">
                {/* Siempre lleva al perfil de Instagram */}
                <a href={INSTAGRAM_URL} target="_blank" rel="noopener noreferrer" className="dg-redes-cta"
                  onClick={() => trackContacto('instagram', 'home_redes_celu')}>
                  <IconoInstagram />
                  Ver en Instagram
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
