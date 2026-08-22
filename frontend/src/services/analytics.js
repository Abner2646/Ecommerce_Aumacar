// src/services/analytics.js
//
// Meta Pixel — tracking de visitas y conversiones para Meta Ads.
//
// El pixel sólo se carga en el build de producción. En `npm start` queda
// apagado para no ensuciar las métricas con el desarrollo; para probarlo en
// local, poner REACT_APP_ANALYTICS_DEBUG=true en .env.development.
//
// El ID va como constante porque el build de producción corre dentro del
// Dockerfile y .env.production está en el .gitignore. De todos modos el Pixel
// ID viaja en el bundle del cliente, no es un secreto.

const PIXEL_ID = process.env.REACT_APP_META_PIXEL_ID || '1072887292056826';
const SCRIPT_SRC = 'https://connect.facebook.net/en_US/fbevents.js';

const isEnabled = () =>
  typeof window !== 'undefined' &&
  Boolean(PIXEL_ID) &&
  (process.env.NODE_ENV === 'production' ||
    process.env.REACT_APP_ANALYTICS_DEBUG === 'true');

// Stub de fbq: encola los eventos disparados antes de que cargue el script.
const ensureStub = () => {
  if (window.fbq) return;

  const fbq = function (...args) {
    if (fbq.callMethod) {
      fbq.callMethod(...args);
    } else {
      fbq.queue.push(args);
    }
  };

  fbq.queue = [];
  fbq.push = fbq;
  fbq.loaded = true;
  fbq.version = '2.0';

  window.fbq = fbq;
  window._fbq = fbq;
};

const loadScript = () => {
  if (document.querySelector(`script[src="${SCRIPT_SRC}"]`)) return;

  const script = document.createElement('script');
  script.async = true;
  script.src = SCRIPT_SRC;
  document.head.appendChild(script);
};

let initialized = false;

/** Inicializa el pixel y dispara el primer PageView. Idempotente. */
export const initAnalytics = () => {
  if (initialized || !isEnabled()) return;
  initialized = true;

  ensureStub();
  loadScript();
  window.fbq('init', PIXEL_ID);
  trackPageView();
};

export const trackPageView = () => {
  if (!isEnabled() || !window.fbq) return;
  window.fbq('track', 'PageView');
};

/** Eventos estándar de Meta (Lead, Contact, ViewContent…). */
export const track = (event, params) => {
  if (!isEnabled() || !window.fbq) return;
  window.fbq('track', event, params);
};

/** Eventos propios, para armar conversiones personalizadas en el Business Manager. */
export const trackCustom = (event, params) => {
  if (!isEnabled() || !window.fbq) return;
  window.fbq('trackCustom', event, params);
};

/* ══════════════════════════════════════════════════════════
   Conversiones del sitio
══════════════════════════════════════════════════════════ */

/** El visitante abrió la ficha de un vehículo. Base para remarketing. */
export const trackViewVehiculo = ({ modelo, marca, precioUSD }) =>
  track('ViewContent', {
    content_name: modelo,
    content_category: marca,
    content_type: 'product',
    value: precioUSD,
    currency: 'USD',
  });

/** El visitante entró a la página de una marca. */
export const trackViewMarca = (marca) =>
  track('ViewContent', {
    content_name: marca,
    content_category: 'marca',
  });

/** Empezó el formulario de compra: llegó a /comprar/:id. */
export const trackIniciarCompra = ({ modelo, marca, precioUSD }) =>
  track('InitiateCheckout', {
    content_name: modelo,
    content_category: marca,
    value: precioUSD,
    currency: 'USD',
  });

/** Completó el formulario de compra y se le abrió el modal de confirmación. */
export const trackFormularioCompleto = ({ modelo, marca }) =>
  trackCustom('FormularioCompra', { modelo, marca });

/**
 * Conversión principal: el visitante abrió WhatsApp con la consulta armada.
 * Es el único punto en el que la consulta realmente le llega a la concesionaria.
 */
export const trackLeadWhatsapp = ({ modelo, marca, precioUSD, origen }) =>
  track('Lead', {
    content_name: modelo,
    content_category: marca,
    value: precioUSD,
    currency: 'USD',
    origen,
  });

/** Click en un canal de contacto genérico, no atado a un vehículo puntual. */
export const trackContacto = (canal, origen) =>
  track('Contact', { content_category: canal, origen });
