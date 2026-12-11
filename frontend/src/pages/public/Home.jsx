// /src/pages/public/Home.jsx
//
// Home rediseñada desde cero con la estética de Autoelevadores DG (skill "estetica-dg-vmax"):
// página blanca y corporativa, interrumpida por bloques oscuros cinematográficos, y un único
// acento caliente (degradado naranja → rojo) en kickers, remates de títulos y CTA principales.
//
// Mismas secciones y misma información que antes:
//   1. Hero (video)            2. Cinta en movimiento
//   3. Selecciona tu marca     4. Clientes cerca de ti
//   5. Por qué elegirnos
// + secciones comerciales en components/public/HomeSecciones.jsx (destacados, financiación,
//   usados, postventa, FAQ, ubicación).
// Estilos: styles/pages/homeDG.css (prefijo dg-).

import React, { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowRight, Phone, ShieldCheck, Banknote, Wrench } from 'lucide-react';
import { marcasApi } from '../../api/marcas.api';
import ClientesCercanos from '../../components/public/ClientesCercanos';
import IntroAumacar from '../../components/public/IntroAumacar';
import WhatsAppBurbuja from '../../components/public/WhatsAppBurbuja';
import RedesHistorias from '../../components/public/RedesHistorias';
import {
  useDestacados, Destacados, Financiacion, Ubicacion,
} from '../../components/public/HomeSecciones';
import PlanCanje from '../../components/public/PlanCanje';
import { trackContacto } from '../../services/analytics';
import { scrollSuaveA } from '../../utils/scrollSuave';
import '../../styles/pages/homeDG.css';
import '../../styles/pages/anchoSecciones.css'; // mismo ancho que la sección de marcas

// Calidad alta a propósito: con q_auto Cloudinary lo recomprimía a ~0,8 Mbps y
// se veía borroso. q_90 queda casi igual al original (1080p, ~3,7 Mbps) y sale
// en un formato que reproducen todos los navegadores (el original es HEVC y
// Chrome en Windows / Firefox muchas veces no lo reproducen). No bajar.
const HERO_VIDEO = 'https://res.cloudinary.com/domckqidv/video/upload/f_auto,q_90/v1776660215/Video_portada_Aumacar_bhteea.mp4';
// Primer cuadro del video: se ve siempre detrás mientras el video carga
const HERO_POSTER = 'https://res.cloudinary.com/domckqidv/video/upload/so_0,w_1920,f_jpg/v1776660215/Video_portada_Aumacar_bhteea.jpg';
const WHATSAPP_URL = 'https://wa.me/5492914277849';
const TELEFONO_URL = 'tel:+542914517000'; // fijo, el mismo que "Llamadas" en el footer
const WHATSAPP_QUIERO_COMPRAR = `${WHATSAPP_URL}?text=${encodeURIComponent('Hola Aumacar! Quiero comprar un auto.')}`;
// Celular/tablet: pantalla táctil sin mouse (o un navegador móvil)
const esCelular = () =>
  window.matchMedia('(hover: none) and (pointer: coarse)').matches ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

// La intro se muestra una vez por carga de página (no al volver a la home desde otra ruta)
let introPlayed = false; // intro del logo activada (poner true para ocultarla)

// La intro tiene que verse SIEMPRE sobre el hero. Si el navegador restaura la
// posición de scroll al recargar (modo "auto"), puede hacerlo después de que la
// intro arrancó y dejarla encima de otra sección. Lo apagamos: la web ya maneja
// el scroll al cambiar de página (SmoothScroll) y los #anclas (abajo, en Home).
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) {
  window.history.scrollRestoration = 'manual';
}

// Parte un título en dos: el comienzo en grafito y el remate (últimas palabras) en degradado
const partirTitulo = (texto, palabrasRemate = 1) => {
  const palabras = (texto || '').trim().split(/\s+/);
  const corte = Math.max(palabras.length - palabrasRemate, 0);
  return [palabras.slice(0, corte).join(' '), palabras.slice(corte).join(' ')];
};

// Scroll animado hasta un elemento, dejando lugar a la navbar fija (utils/scrollSuave.js)
const irA = (id, offset = 90) => scrollSuaveA(id, offset);
// "Ver modelos": la sección de marcas tiene mucho aire arriba, así que se baja también ese aire para que
// "Nuestras marcas" quede justo bajo la barra y las tarjetas se vean casi enteras. Se apunta a la sección y
// no al título porque el título todavía está corrido 75 px por la animación de aparición.
const irAMarcas = () => {
  const seccion = document.getElementById('marcas');
  const aire = seccion ? parseFloat(getComputedStyle(seccion).paddingTop) || 0 : 0;
  irA('marcas', 110 - aire);
};

// Aparición al entrar en pantalla (como el Reveal de DG): sube 75px y se funde, una sola vez
// Las tarjetas que llegan después desde la API (marcas) también se observan.
export const useReveal = () => {
  useEffect(() => {
    const raiz = document.querySelector('.dg-home');
    if (!raiz) return undefined;
    if (!('IntersectionObserver' in window)) {
      raiz.querySelectorAll('.dg-reveal').forEach((el) => el.classList.add('dg-reveal--visible'));
      return undefined;
    }
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          e.target.classList.add('dg-reveal--visible');
          io.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    // observe() sobre un elemento ya observado no hace nada: se puede llamar de nuevo sin riesgo
    const observar = () => raiz
      .querySelectorAll('.dg-reveal:not(.dg-reveal--visible)')
      .forEach((el) => io.observe(el));
    observar();
    const mo = new MutationObserver(observar);
    mo.observe(raiz, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
};

// Encabezado de sección: kicker rojo + título partido con remate en degradado + bajada
export function SectionHeader({ kicker, titulo, remate = 1, bajada, dark = false }) {
  const [a, b] = partirTitulo(titulo, remate);
  return (
    <div className={`dg-head dg-reveal ${dark ? 'dg-head--dark' : ''}`}>
      {kicker && <span className="dg-kicker">{kicker}</span>}
      <h2 className="dg-h2">
        {a} {a && <br className="dg-br-mobile" />}
        <span className="dg-accent-text">{b}</span>
      </h2>
      {bajada && <p className="dg-sub">{bajada}</p>}
    </div>
  );
}

/* ─────────────────────────── 1. Hero ─────────────────────────── */
function Hero() {
  const { t } = useTranslation();
  const videoRef = useRef(null);
  const [titulo1, titulo2] = partirTitulo(t('home.hero.title'));

  // Video: arranca invisible (evita el cuadro negro) y aparece con fundido cuando tiene imagen
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    // Durante la intro el video queda en pausa: así el velo no tiene que
    // desenfocar un video en movimiento en cada frame (tirones/parpadeo).
    // La intro lo reanuda al desmontarse.
    const enIntro = () => ['intro-activa', 'intro-nav', 'intro-nav-in', 'intro-hero']
      .some((c) => document.body.classList.contains(c));
    const mostrar = () => {
      video.style.opacity = '1';
      if (!enIntro() && video.paused) video.play().catch(() => {});
    };
    video.addEventListener('canplay', mostrar);
    if (video.readyState >= 3) mostrar();
    else if (!enIntro()) video.play().catch(() => {});
    return () => video.removeEventListener('canplay', mostrar);
  }, []);


  return (
    <section className="dg-hero" aria-label="Portada">
      <div className="dg-hero-sticky">
        <div className="dg-hero-media" aria-hidden="true">
          <img src={HERO_POSTER} alt="" className="dg-hero-img" />
          <video ref={videoRef} src={HERO_VIDEO} className="dg-hero-img dg-hero-video" autoPlay muted playsInline loop />
        </div>
        <div className="dg-hero-veil" aria-hidden="true"></div>
        <div className="dg-hero-scrim" aria-hidden="true"></div>

        {/* hero-intro-content: lo usa la intro (styles/intro.css) para que el texto espere */}
        <div className="dg-container dg-hero-content hero-intro-content">
          <div className="dg-hero-text">
            <p className="dg-hero-eyebrow">
              <span className="dg-hero-eyebrow-line" aria-hidden="true"></span>
              Concesionario oficial
              <span className="dg-hero-eyebrow-marcas">Subaru <i aria-hidden="true">/</i> Suzuki</span>
            </p>
            <h1 className="dg-hero-title">
              {titulo1 && (
                <>
                  <span className="dg-hero-title-line">{titulo1}</span>
                  <br />
                </>
              )}
              <span className="dg-accent-text dg-hero-title-line dg-hero-title-line--2">{titulo2}</span>
            </h1>
            <p className="dg-hero-sub">{t('home.hero.subtitle')}</p>
            <div className="dg-actions">
              <button type="button" className="dg-btn dg-btn--gradient dg-hero-cta dg-hero-cta--solo" onClick={irAMarcas}>
                {t('home.hero.btnExploreBrands')}
              </button>
              {/* En el celular abre el marcador para llamar; en la PC abre WhatsApp con "Quiero comprar" */}
              <a
                href={TELEFONO_URL}
                className="dg-btn dg-btn--glass dg-hero-cta dg-hero-cta--wa"
                onClick={(e) => {
                  if (esCelular()) { trackContacto('telefono', 'home_hero'); return; }
                  e.preventDefault();
                  trackContacto('whatsapp', 'home_hero');
                  window.open(WHATSAPP_QUIERO_COMPRAR, '_blank', 'noopener,noreferrer');
                }}
              >
                <span className="dg-hero-cta-ico" aria-hidden="true">
                  <Phone size={15} strokeWidth={2.2} />
                </span>
                Quiero comprar
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────── 2. Selecciona tu marca ─────────────────────── */
function Marcas() {
  const { t } = useTranslation();
  const [marcas, setMarcas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [activa, setActiva] = useState(0); // "Telón": la marca abierta (desktop)

  useEffect(() => {
    let vivo = true;
    let timer = null;
    const cargar = (intento = 0) => {
      marcasApi.getAll()
        .then((res) => {
          if (!vivo) return;
          setMarcas(res.marcas || []);
          setCargando(false);
        })
        .catch((err) => {
          console.error('Error al obtener marcas:', err);
          if (!vivo) return;
          if (intento < 3) {
            timer = setTimeout(() => cargar(intento + 1), 800 * (intento + 1));
          } else {
            setCargando(false);
          }
        });
    };
    cargar();
    return () => {
      vivo = false;
      if (timer) clearTimeout(timer);
    };
  }, []);

  // El video de la marca se reproduce al pasar el mouse (si tiene)
  const play = (e) => {
    const v = e.currentTarget.querySelector('video');
    if (v) { v.style.opacity = '1'; v.play().catch(() => {}); }
  };
  const stop = (e) => {
    const v = e.currentTarget.querySelector('video');
    if (v) { v.pause(); v.currentTime = 0; v.style.opacity = '0'; }
  };

  return (
    // "Telón" (fondo oscuro): en desktop una marca está abierta, grande y a color, y la
    // otra queda angosta en blanco y negro; al pasar el mouse se intercambian.
    <section id="marcas" className="dg-section dg-marcas-noche">
      <div className="dg-container">
        <SectionHeader kicker="Nuestras marcas" titulo={t('home.brands.title')} />
        <div className="dg-brand-grid dg-brand-color dg-brand-telon">
          {cargando && marcas.length === 0 && Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="dg-photo-card dg-photo-card--skeleton" aria-hidden="true" />
          ))}
          {marcas.map((marca, i) => {
            const slug = (marca.slug || '').toLowerCase();
            const marcaClase = slug.includes('subaru')
              ? 'dg-photo-card--subaru'
              : slug.includes('suzuki')
                ? 'dg-photo-card--suzuki'
                : '';

            return (
              <Link
                key={marca.id}
                to={`/marca/${marca.slug}`}
                className={`dg-photo-card ${marcaClase} dg-reveal`}
                // atributo y no clase: React no tiene que pisar dg-reveal--visible (lo agrega el observer)
                data-activa={i === activa ? 'si' : 'no'}
                onMouseEnter={(e) => { setActiva(i); play(e); }}
                onFocus={() => setActiva(i)}
                onMouseLeave={stop}
              >
              {/* Marco: recorta foto/video con las esquinas redondeadas */}
              <span className="dg-photo-card-marco" aria-hidden="true">
                <img src={marca.fotoPresentacion} alt="" className="dg-photo-card-img" />
                {marca.videoPresentacion && (
                  <video src={marca.videoPresentacion} className="dg-photo-card-img dg-photo-card-video" muted playsInline loop preload="none" />
                )}
                <span className="dg-photo-card-veil"></span>
              </span>
              <span className="dg-photo-card-body">
                {marca.logo && (
                  <span className="dg-glass-icon" aria-hidden="true">
                    <img src={marca.logo} alt="" />
                  </span>
                )}
                <span className="dg-photo-card-title">{marca.nombre?.toUpperCase()}</span>
                {marca.descripcion && <span className="dg-photo-card-text">{marca.descripcion}</span>}
                <span className="dg-glass-pill">
                  <span className="dg-glass-pill-fill" aria-hidden="true"></span>
                  {t('home.brands.btnExploreModels')}
                  <ArrowRight size={15} strokeWidth={2.4} aria-hidden="true" />
                </span>
              </span>
            </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────── 5. Por qué elegirnos ─────────────────────── */
// Opcional: kicker, titulo e items propios (la página de marca lo usa para "Por qué Subaru/Suzuki")
export function Beneficios({ id, kicker, titulo, items: itemsPropios }) {
  const { t } = useTranslation();
  const items = itemsPropios || [
    { Icon: ShieldCheck, titulo: t('home.features.warranty.title'), texto: t('home.features.warranty.description') },
    { Icon: Banknote, titulo: t('home.features.financing.title'), texto: t('home.features.financing.description') },
    { Icon: Wrench, titulo: t('home.features.service.title'), texto: t('home.features.service.description') },
  ];
  return (
    <section id={id} className="dg-section dg-section--tight">
      <div className="dg-container">
        <SectionHeader
          kicker={kicker || t('home.features.badge')}
          titulo={titulo || t('home.features.title')}
        />
        {/* Una sola caja con tres columnas separadas por filetes, como las cifras de DG */}
        <div className="dg-benefits dg-reveal">
          {items.map(({ Icon, titulo, texto }) => (
            <div key={titulo} className="dg-benefit">
              <Icon className="dg-benefit-icon" strokeWidth={1.5} aria-hidden="true" />
              <h3 className="dg-benefit-title">{titulo}</h3>
              <span className="dg-benefit-rule" aria-hidden="true"></span>
              <p className="dg-benefit-text">{texto}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ─────────────────────────── Página ─────────────────────────── */
const Home = () => {
  const location = useLocation();
  // La intro corre al cargar la página, o de nuevo si se toca el logo de la navbar
  // (desde otra ruta llega con state.intro; en la home, con el evento 'aumacar:intro')
  const [introDone, setIntroDone] = useState(() => introPlayed && !location.state?.intro);
  const handleIntroDone = useCallback(() => {
    introPlayed = true;
    setIntroDone(true);
  }, []);
  useEffect(() => {
    const repetir = () => setIntroDone(false);
    window.addEventListener('aumacar:intro', repetir);
    return () => window.removeEventListener('aumacar:intro', repetir);
  }, []);

  const { vehiculos: destacados, cargando: cargandoDestacados } = useDestacados();
  useReveal();

  // "Contacto" desde la navbar lleva a la sección de ubicación
  useEffect(() => {
    const handler = () => irA('ubicacion', 70);
    window.addEventListener('scrollToContacto', handler);
    return () => window.removeEventListener('scrollToContacto', handler);
  }, []);

  // Llegada con hash desde la navbar en otra página (/#usados, /#financiacion, /#destacados):
  // espera a que terminen la intro y la carga de destacados para que la posición sea la final
  const { hash } = location;
  useEffect(() => {
    const id = hash.replace('#', '');
    if (!id || !introDone || cargandoDestacados) return undefined;
    const timer = setTimeout(() => irA(id), 150);
    return () => clearTimeout(timer);
  }, [hash, introDone, cargandoDestacados]);

  return (
    <main className="dg-home">
      {!introDone && <IntroAumacar onDone={handleIntroDone} />}
      <Hero />
      <Marcas />
      <Destacados vehiculos={destacados} cargando={cargandoDestacados} />
      <Financiacion />
      <ClientesCercanos />
      <PlanCanje listo={introDone} />
      <Beneficios />
      <RedesHistorias vehiculos={destacados} />
      {/* Preguntas frecuentes: oculta a pedido (el componente sigue en HomeSecciones.jsx) */}
      {/* <Faq /> */}
      <Ubicacion />

      {/* WhatsApp flotante abajo a la derecha (como DG): aparece cuando termina la intro */}
      {introDone && <WhatsAppBurbuja />}
      {introDone && (
        <a
          href={WHATSAPP_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="dg-wa-float"
          aria-label="Escribinos por WhatsApp"
          onClick={() => trackContacto('whatsapp', 'home_flotante')}
        >
          <span className="dg-wa-ping" aria-hidden="true"></span>
          <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2C2.2 6.5 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.1 0 12 0 5.5 0 .2 5.3.2 11.8c0 2.1.5 4.1 1.6 5.9L0 24l6.4-1.7c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.3z" />
          </svg>
        </a>
      )}
    </main>
  );
};

export default Home;
