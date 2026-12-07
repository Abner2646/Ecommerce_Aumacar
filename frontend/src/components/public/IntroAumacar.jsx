// /src/components/public/IntroAumacar.jsx
// Intro cinematográfica de la home — concepto 30: "Viaje al menú".
//   El logo aparece grande en el centro sobre el hero desenfocado y oscurecido;
//   después se achica y viaja hasta su lugar en la barra de menú, donde queda.
//   El hero emerge a través del fundido y la transición se ve de corrido.
import React, { useEffect, useRef, useState } from 'react';
import logoIntro from '../../assets/images/symbol-aumacar-light-recorte.png'; // mismo recorte que la navbar
import '../../styles/intro.css';

const ENTER_MS = 1400;   // un círculo se abre desde el signo y descubre el logo (iris)
const HOLD = 300;        // respiro antes de viajar
const TRAVEL_MS = 950;   // viaje hasta el logo del navbar
const WAIT_MAX = 700;    // si el logo tarda en cargar, arrancamos igual
const HERO_TITLE_MS = 2300; // entrada del texto del hero tras revealHero (último: botones, 780 ms + 1500 ms)

export default function IntroAumacar({ onDone }) {
  const logoRef = useRef(null);
  const finishRef = useRef(null);
  const timers = useRef([]);

  const [visible, setVisible] = useState(false);
  const [viaje, setViaje] = useState(null);
  const [saliendo, setSaliendo] = useState(false);
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const body = document.body;
    const prevOverflow = body.style.overflow;
    body.style.overflow = 'hidden';
    body.classList.add('intro-activa', 'intro-nav');

    // La intro corre siempre sobre el hero: arriba de todo, también para Lenis
    // (si no, al soltar el bloqueo volvería a la posición que tenía guardada).
    // Y mientras dure, cualquier cosa que mueva el scroll (restauración tardía
    // del navegador, un #ancla en la URL) se corrige al instante.
    const lenis = window.__lenis;
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    window.scrollTo(0, 0);
    const alTope = () => {
      if (window.scrollY !== 0) window.scrollTo(0, 0);
    };
    window.addEventListener('scroll', alTope, { passive: true });

    // Pausamos el video del hero mientras dura la intro: el desenfoque y el
    // fundido se calculan sobre una imagen fija (mucho más barato) y se evita
    // el parpadeo de repintar un video en movimiento frame a frame.
    const heroVideo = document.querySelector('.dg-hero-video');
    if (heroVideo) heroVideo.pause();

    const classes = ['intro-activa', 'intro-nav', 'intro-hero', 'intro-nav-in'];
    const later = (fn, ms) => timers.current.push(setTimeout(fn, ms));
    let cancelled = false;
    let rafId = null;
    let started = false;
    let revealed = false;
    let revealAt = 0;
    let finished = false;

    const revealHero = () => {
      if (revealed) return;
      revealed = true;
      revealAt = performance.now();
      body.classList.remove('intro-activa');
      body.classList.add('intro-hero');
      setSaliendo(true);
      // Reanudamos el video cuando empieza a fundirse el velo, no recién al
      // desmontar: así el hero ya está en movimiento cuando queda visible y no
      // se percibe el "arranque" de golpe sobre la imagen fija.
      if (heroVideo) {
        const p = heroVideo.play();
        if (p) p.catch(() => {});
      }
    };

    const finish = () => {
      if (finished) return;
      finished = true;
      revealHero();
      setListo(true);
      // La barra ya está visible; ahora aparece su logo justo donde aterrizó el grande.
      body.classList.remove('intro-nav');
      body.classList.add('intro-nav-in');
      // OJO: no devolvemos el overflow acá. Si volviera la barra de scroll el
      // viewport se angosta ~16px y el logo centrado salta ~8px justo en el
      // relevo (se veía corrido). Se restaura en el cleanup, ya sin intro.
      // Esperamos a que termine la entrada del título del hero antes de desmontar
      // la intro (que limpia la clase intro-hero del body).
      const elapsedSinceReveal = performance.now() - revealAt;
      const waitForTitle = Math.max(520, Math.round(HERO_TITLE_MS - elapsedSinceReveal));
      later(() => onDone(), waitForTitle);
    };
    finishRef.current = finish;

    const start = () => {
      if (started || cancelled) return;
      started = true;

      // Garantizamos al menos un frame pintado en el estado inicial (oculto)
      // para que las animaciones de entrada del signo y el texto corran siempre.
      rafId = requestAnimationFrame(() => {
        if (cancelled) return;
        setVisible(true);

        // Nota: esta intro se reproduce siempre, incluso si el sistema tiene
        // "Efectos de animación" apagado (prefers-reduced-motion: reduce). Es un
        // momento de marca puntual y así se ve igual en cualquier equipo; antes
        // el atajo a finish() en 260ms la hacía parecer un parpadeo.
        const travelStart = ENTER_MS + HOLD;

        // Medimos el logo real del navbar y llevamos el grande hasta ahí.
        // Ojo: en desktop .cns-navbar-logo vive en una grilla 1fr auto 1fr, así que
        // su caja se estira (~400px) aunque el logo visible (símbolo + texto) mida
        // mucho menos. Medimos los hijos visibles para aterrizar justo sobre ellos.
        later(() => {
          const el = logoRef.current;
          const target = document.querySelector('.cns-navbar-logo');
          if (!el || !target) return;
          const a = el.getBoundingClientRect();
          const partes = [...target.children]
            .map((c) => c.getBoundingClientRect())
            .filter((r) => r.width > 0 && r.height > 0);
          if (!a.width || !a.height || !partes.length) return;
          const left = Math.min(...partes.map((r) => r.left));
          const right = Math.max(...partes.map((r) => r.right));
          const top = Math.min(...partes.map((r) => r.top));
          const bottom = Math.max(...partes.map((r) => r.bottom));
          const bw = right - left;
          const bh = bottom - top;
          if (!bw || !bh) return;
          setViaje({
            dx: (left + bw / 2) - (a.left + a.width / 2),
            dy: (top + bh / 2) - (a.top + a.height / 2),
            // Escala por ANCHO: en la navbar el renglón del nombre es más alto que el símbolo,
            // así que la altura no sirve para comparar; el ancho (símbolo + espacio + nombre) sí.
            scale: bw / a.width,
          });
          // El relevo (aparece el logo del navbar + se apaga el grande) se hace
          // cuando el VUELO TERMINA de verdad, no por reloj: la transición puede
          // arrancar unos ms después del timer y, por la curva suave del final,
          // un timer adelantado mostraría el logo del navbar encima del grande
          // a medio achicar (se veía doble).
          const onEnd = (e) => {
            if (e.target !== el || e.propertyName !== 'transform') return;
            el.removeEventListener('transitionend', onEnd);
            finish();
          };
          el.addEventListener('transitionend', onEnd);
        }, travelStart);

        later(revealHero, travelStart + Math.round(TRAVEL_MS * 0.45));
        // Red de seguridad por si 'transitionend' no llegara a dispararse.
        later(finish, travelStart + TRAVEL_MS + 400);
      });
    };

    // Arrancamos cuando el logo está listo para que el viaje no empiece en vacío
    const img = new Image();
    img.onload = start;
    img.onerror = start;
    img.src = logoIntro;
    if (img.complete) start();
    later(start, WAIT_MAX);

    return () => {
      cancelled = true;
      if (rafId !== null) cancelAnimationFrame(rafId);
      timers.current.forEach(clearTimeout);
      timers.current = [];
      window.removeEventListener('scroll', alTope);
      body.style.overflow = prevOverflow;
      classes.forEach((c) => body.classList.remove(c));
      if (heroVideo) {
        const p = heroVideo.play();
        if (p) p.catch(() => {});
      }
    };
  }, [onDone]);

  const className = [
    'intro-velo',
    visible && 'intro-velo--visible',
    saliendo && 'intro-velo--saliendo',
    listo && 'intro-velo--listo',
  ].filter(Boolean).join(' ');

  const style = viaje
    ? { transform: `translate(${viaje.dx}px, ${viaje.dy}px) scale(${viaje.scale})` }
    : undefined;

  return (
    <div
      className={className}
      role="presentation"
      onClick={() => finishRef.current && finishRef.current()}
    >
      <div className="intro-fondo" aria-hidden="true" />
      <span className="intro-logo" ref={logoRef} style={style} aria-label="aumacar s.r.l">
        {/* intro-logo-in: lo anima la entrada (iris); el transform de
            intro-logo queda libre para el viaje al navbar */}
        <span className="intro-logo-in">
          <img src={logoIntro} alt="" className="intro-logo-symbol" draggable="false" />
          <span className="intro-logo-text">aumacar s.r.l</span>
        </span>
      </span>
    </div>
  );
}
