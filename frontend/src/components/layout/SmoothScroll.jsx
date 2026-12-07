// src/components/layout/SmoothScroll.jsx
//
// Scroll suave y "pesado" con Lenis en toda la web pública (desktop y mobile).
//
// - Rueda del mouse y trackpad: suavizado con inercia (lerp bajo = más pesado).
// - Táctil: syncTouch para que en el celular también tenga la misma inercia.
// - Teclado: Lenis no suaviza el teclado, así que flechas, Re/Av Pág, Espacio e
//   Inicio/Fin se animan acá. Si el foco está en un campo de texto, no se toca.
// - Bloqueos de scroll: cuando algo pone body { overflow: hidden } (intro, menú
//   mobile), Lenis se frena; al quitarlo, vuelve a andar.
// - Elementos con scroll propio (listas, modales) scrollean nativo (allowNestedScroll).
// - El panel /admin y /login quedan con el scroll normal del navegador.
//
// La instancia queda en window.__lenis para que utils/scrollSuave.js la use.

import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import '../../styles/lenis.css';

const LENIS_OPCIONES = {
  lerp: 0.075,              // más bajo = más pesado (0.1 es el default)
  wheelMultiplier: 0.9,
  smoothWheel: true,
  syncTouch: true,          // inercia también en táctil
  syncTouchLerp: 0.07,
  touchMultiplier: 1.1,
  allowNestedScroll: true,
  respectReducedMotion: false, // con las animaciones de Windows apagadas, igual queremos el scroll suave
};

const PASO_FLECHA = 140; // px por flecha
const TECLAS = new Set(['ArrowDown', 'ArrowUp', 'PageDown', 'PageUp', ' ', 'Home', 'End']);

const esEditable = (el) => {
  if (!el || el === document.body) return false;
  const tag = el.tagName;
  return el.isContentEditable || tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT';
};

const esPanelInterno = (pathname) => pathname.startsWith('/admin') || pathname.startsWith('/login');

export default function SmoothScroll() {
  const { pathname, hash } = useLocation();
  const activo = !esPanelInterno(pathname);

  useEffect(() => {
    if (!activo) return undefined;

    const lenis = new Lenis(LENIS_OPCIONES);
    window.__lenis = lenis;

    let frame = requestAnimationFrame(function loop(tiempo) {
      lenis.raf(tiempo);
      frame = requestAnimationFrame(loop);
    });

    // Teclado
    const onKeyDown = (e) => {
      if (!TECLAS.has(e.key) || e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey) return;
      const foco = document.activeElement;
      if (esEditable(foco) || foco?.closest?.('[data-lenis-prevent]')) return;
      // Espacio sobre un botón o link: que haga su acción normal
      if (e.key === ' ' && foco && foco !== document.body && foco.matches('button, a, [role="button"], summary')) return;
      if (lenis.isStopped) return;

      const pagina = window.innerHeight * 0.85;
      const desde = lenis.targetScroll;
      let destino = null;
      switch (e.key) {
        case 'ArrowDown': destino = desde + PASO_FLECHA; break;
        case 'ArrowUp': destino = desde - PASO_FLECHA; break;
        case 'PageDown': destino = desde + pagina; break;
        case 'PageUp': destino = desde - pagina; break;
        case ' ': destino = desde + (e.shiftKey ? -pagina : pagina); break;
        case 'Home': destino = 0; break;
        case 'End': destino = lenis.limit; break;
        default: return;
      }
      e.preventDefault();
      const largo = e.key === 'Home' || e.key === 'End';
      lenis.scrollTo(destino, { duration: largo ? 1.6 : 0.9, easing: (t) => 1 - Math.pow(1 - t, 3) });
    };
    window.addEventListener('keydown', onKeyDown);

    // Bloqueos de scroll hechos con body { overflow: hidden }
    const body = document.body;
    const sincronizarBloqueo = () => {
      if (body.style.overflow === 'hidden') lenis.stop();
      else lenis.start();
    };
    sincronizarBloqueo();
    const observer = new MutationObserver(sincronizarBloqueo);
    observer.observe(body, { attributes: true, attributeFilter: ['style'] });

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', onKeyDown);
      observer.disconnect();
      lenis.destroy();
      if (window.__lenis === lenis) delete window.__lenis;
    };
  }, [activo]);

  // Al cambiar de página: arriba de todo (si no viene con #sección, que la maneja la home)
  useEffect(() => {
    if (hash) return;
    const lenis = window.__lenis;
    if (lenis) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.resize();
    } else {
      window.scrollTo(0, 0);
    }
  }, [pathname, hash]);

  return null;
}
