// src/utils/scrollSuave.js
//
// Scroll animado hasta una sección, con aceleración y frenado suaves (easeInOutCubic).
// - La duración depende de la distancia (entre 500 y 1300 ms).
// - El destino se recalcula en cada cuadro: si algo cambia de alto mientras baja
//   (imágenes que cargan, carruseles), igual llega justo a la sección.
// - Si el usuario gira la rueda, toca la pantalla o usa el teclado, se corta.
// - Siempre anima, aunque el sistema tenga "reducir movimiento" (en Windows con los
//   efectos de animación apagados el salto se veía "de golpe").

const DURACION_MIN = 500;
const DURACION_MAX = 1300;

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

let animacionActual = null;

const destinoDe = (el, offset) =>
  Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - offset);

export function cancelarScrollSuave() {
  if (animacionActual) animacionActual();
}

/**
 * Lleva la página hasta el elemento con ese id.
 * @returns {boolean} false si el elemento no existe.
 */
export function scrollSuaveA(id, offset = 90, reintento = false) {
  const el = document.getElementById(id);
  if (!el) return false;

  cancelarScrollSuave();

  // Con Lenis activo (components/layout/SmoothScroll.jsx) el scroll lo anima Lenis:
  // si animáramos acá también, los dos se pelearían cuadro a cuadro.
  const lenis = window.__lenis;
  // Recién cerrado el menú mobile, Lenis sigue frenado un instante: reintenta en 2 cuadros
  if (lenis && lenis.isStopped && !reintento) {
    requestAnimationFrame(() => requestAnimationFrame(() => scrollSuaveA(id, offset, true)));
    return true;
  }
  if (lenis && !lenis.isStopped) {
    const distanciaLenis = Math.abs(destinoDe(el, offset) - window.pageYOffset);
    lenis.scrollTo(el, {
      offset: -offset,
      duration: Math.min(DURACION_MAX, Math.max(DURACION_MIN, distanciaLenis * 0.45)) / 1000 + 0.4,
      easing: easeInOutCubic,
    });
    return true;
  }

  const html = document.documentElement;
  const inicio = window.pageYOffset;
  const distancia = Math.abs(destinoDe(el, offset) - inicio);
  if (distancia < 2) return true;
  const duracion = Math.min(DURACION_MAX, Math.max(DURACION_MIN, distancia * 0.45));

  // El scroll-behavior: smooth del CSS suavizaría cada paso y la animación quedaría trabada
  const behaviorPrevio = html.style.scrollBehavior;
  html.style.scrollBehavior = 'auto';

  let frame = null;
  let t0 = null;

  const terminar = () => {
    if (frame) cancelAnimationFrame(frame);
    frame = null;
    html.style.scrollBehavior = behaviorPrevio;
    window.removeEventListener('wheel', terminar);
    window.removeEventListener('touchstart', terminar);
    window.removeEventListener('keydown', terminar);
    if (animacionActual === terminar) animacionActual = null;
  };

  const paso = (ahora) => {
    if (t0 === null) t0 = ahora;
    const p = Math.min((ahora - t0) / duracion, 1);
    const destino = destinoDe(el, offset);
    window.scrollTo(0, inicio + (destino - inicio) * easeInOutCubic(p));
    if (p < 1) frame = requestAnimationFrame(paso);
    else terminar();
  };

  window.addEventListener('wheel', terminar, { passive: true });
  window.addEventListener('touchstart', terminar, { passive: true });
  window.addEventListener('keydown', terminar);
  animacionActual = terminar;
  frame = requestAnimationFrame(paso);
  return true;
}
