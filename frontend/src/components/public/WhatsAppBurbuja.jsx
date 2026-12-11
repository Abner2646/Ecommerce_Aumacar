// src/components/public/WhatsAppBurbuja.jsx
//
// Cartel tipo chat de WhatsApp encima del botón flotante.
// Aparece a los 2 s, queda 8 s y se oculta; vuelve a aparecer cada 25 s.
// Mientras el mouse o el foco están dentro, no se oculta.
// Si el usuario lo cierra con la X, se oculta solo en esta visita: al recargar vuelve.

import React, { useEffect, useRef, useState } from 'react';
import { X, Send } from 'lucide-react';
import { trackContacto } from '../../services/analytics';
import symbolLight from '../../assets/images/symbol-aumacar-light.png';

const WHATSAPP_NUMERO = '5492914277849';
const PRIMERA_VEZ = 2000;
const VISIBLE = 8000;
const CADA = 25000;

// Celular: mientras el hero ocupa la pantalla el cartel no aparece (tapaba "Ver modelos" y
// "Quiero comprar"); espera a que se pase el hero. En desktop no cambia nada.
const enHeroMovil = () => {
  if (!window.matchMedia('(max-width: 639px)').matches) return false;
  const hero = document.querySelector('.dg-hero, [data-hero]'); // home o portada de una marca
  return !!hero && hero.getBoundingClientRect().bottom > window.innerHeight * 0.5;
};

// Mientras la persona usa un formulario de la página (escribe en un campo, mueve una barra o
// tiene abierto el desplegable de modelos) el cartel no aparece: tapaba lo que estaba tocando
const CAMPOS = 'input, textarea, select, .dg-f01-sel';
const esCampoDeLaPagina = (el) => !!el?.closest?.(CAMPOS) && !el.closest('.dg-wa-chat');
const usandoFormulario = () => esCampoDeLaPagina(document.activeElement) || !!document.querySelector('.dg-f01-sel.is-abierta');

const waLink = (texto) => `https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(texto)}`;
const horaActual = () => new Date().toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });

export default function WhatsAppBurbuja() {
  const [visible, setVisible] = useState(false);
  const [cerrado, setCerrado] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [hora, setHora] = useState(horaActual);
  const interactuando = useRef(false); // mouse o foco dentro: no se oculta
  const ocultarRef = useRef(null);

  useEffect(() => {
    if (cerrado) return undefined;
    const ocultar = () => {
      if (interactuando.current) {
        ocultarRef.current = setTimeout(ocultar, 1000);
        return;
      }
      setVisible(false);
    };
    let pendiente = false; // le tocaba aparecer pero estaba en el hero (celular)
    const mostrar = () => {
      if (enHeroMovil()) { pendiente = true; return; }
      pendiente = false;
      if (usandoFormulario()) return; // esta vez no: vuelve en la próxima vuelta
      setHora(horaActual());
      setVisible(true);
      clearTimeout(ocultarRef.current);
      ocultarRef.current = setTimeout(ocultar, VISIBLE);
    };
    // Al pasar el hero aparece lo que quedó pendiente; si se vuelve al hero, se oculta
    const alScrollear = () => {
      if (enHeroMovil()) {
        if (!interactuando.current) setVisible(false);
      } else if (pendiente) {
        mostrar();
      }
    };
    window.addEventListener('scroll', alScrollear, { passive: true });
    // Si ya estaba a la vista y la persona empieza a usar un formulario, se esconde
    const alUsarCampo = (e) => { if (esCampoDeLaPagina(e.target)) setVisible(false); };
    document.addEventListener('focusin', alUsarCampo);
    document.addEventListener('pointerdown', alUsarCampo);
    let intervalo = null;
    const inicio = setTimeout(() => {
      mostrar();
      intervalo = setInterval(mostrar, CADA);
    }, PRIMERA_VEZ);
    return () => {
      clearTimeout(inicio);
      clearInterval(intervalo);
      clearTimeout(ocultarRef.current);
      window.removeEventListener('scroll', alScrollear);
      document.removeEventListener('focusin', alUsarCampo);
      document.removeEventListener('pointerdown', alUsarCampo);
    };
  }, [cerrado]);

  if (cerrado) return null;

  const cerrar = () => {
    setVisible(false);
    setCerrado(true);
  };

  const enviar = (texto, origen) => {
    window.open(waLink(texto), '_blank', 'noopener,noreferrer');
    trackContacto('whatsapp', origen);
    setMensaje('');
  };

  return (
    <div
      className={`dg-wa-chat ${visible ? 'dg-wa-chat--open' : ''}`}
      role="dialog"
      aria-label="Chat de WhatsApp con Aumacar"
      aria-hidden={!visible}
      onMouseEnter={() => { interactuando.current = true; }}
      onMouseLeave={() => { interactuando.current = false; }}
      onFocus={() => { interactuando.current = true; }}
      onBlur={() => { interactuando.current = false; }}
    >
      <div className="dg-wa-chat-head">
        <span className="dg-wa-chat-avatar" aria-hidden="true"><img src={symbolLight} alt="" /></span>
        <span className="dg-wa-chat-who">
          <strong>AUMACAR S.R.L</strong>
          <span><i aria-hidden="true" /> En línea</span>
        </span>
        <button type="button" className="dg-wa-chat-close" aria-label="Cerrar"
          onClick={cerrar} tabIndex={visible ? 0 : -1}>
          <X size={15} strokeWidth={2.2} />
        </button>
      </div>

      <div className="dg-wa-chat-body">
        <div className="dg-wa-msg dg-wa-msg--in">
          <strong>¡Hola! 👋</strong>
          <p>Somos concesionario oficial Subaru y Suzuki. Financiación y tomamos tu usado.</p>
          <time>{hora}</time>
        </div>
        <button type="button" className="dg-wa-msg dg-wa-msg--out" tabIndex={visible ? 0 : -1}
          onClick={() => enviar('Hola Aumacar! Quiero comprar un auto, ¿me asesoran?', 'home_burbuja_consultar')}>
          Quiero comprar
          <time>{hora} <span className="dg-wa-check" aria-hidden="true">✓✓</span></time>
        </button>
      </div>

      <form
        className="dg-wa-chat-input"
        onSubmit={(e) => { e.preventDefault(); if (mensaje.trim()) enviar(mensaje.trim(), 'home_burbuja_mensaje'); }}
      >
        <input
          value={mensaje}
          onChange={(e) => setMensaje(e.target.value)}
          placeholder="Escribí un mensaje"
          aria-label="Escribí un mensaje"
          tabIndex={visible ? 0 : -1}
        />
        <button type="submit" aria-label="Enviar por WhatsApp" tabIndex={visible ? 0 : -1}>
          <Send size={13} strokeWidth={2.4} />
        </button>
      </form>
    </div>
  );
}
