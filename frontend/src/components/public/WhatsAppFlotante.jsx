// src/components/public/WhatsAppFlotante.jsx
//
// Botón redondo de WhatsApp abajo a la derecha + cartel tipo chat (WhatsAppBurbuja).
// Estilos: .dg-wa-float en styles/pages/homeDG.css (es el mismo de la home).

import React from 'react';
import WhatsAppBurbuja from './WhatsAppBurbuja';
import { trackContacto } from '../../services/analytics';

export default function WhatsAppFlotante({ origen = 'flotante', sinGlobo = false }) {
  // sinGlobo: en las fichas de vehículo el cartel de chat tapaba el botón de compra.
  return (
    <>
      {sinGlobo ? null : <WhatsAppBurbuja />}
      <a
        href="https://wa.me/5492914277849"
        target="_blank"
        rel="noopener noreferrer"
        className="dg-wa-float"
        aria-label="Escribinos por WhatsApp"
        onClick={() => trackContacto('whatsapp', origen)}
      >
        <span className="dg-wa-ping" aria-hidden="true"></span>
        <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1-.3-.1-.5-.1-.7.1-.2.3-.8 1-.9 1.2-.2.2-.3.2-.6.1-.3-.1-1.3-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6l.4-.5c.1-.2.2-.3.3-.5.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4s1 2.8 1.2 3c.1.2 2 3.1 4.9 4.3.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.6-.1 1.8-.7 2-1.4.2-.7.2-1.3.2-1.4-.1-.1-.3-.2-.6-.4zM12 21.8c-1.8 0-3.5-.5-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4c-1-1.6-1.5-3.4-1.5-5.2C2.2 6.5 6.6 2.2 12 2.2c2.6 0 5.1 1 6.9 2.9 1.8 1.8 2.9 4.3 2.9 6.9 0 5.4-4.4 9.8-9.8 9.8zm8.4-18.2C18.1 1.3 15.1 0 12 0 5.5 0 .2 5.3.2 11.8c0 2.1.5 4.1 1.6 5.9L0 24l6.4-1.7c1.7.9 3.7 1.4 5.6 1.4 6.5 0 11.8-5.3 11.8-11.8 0-3.2-1.2-6.1-3.4-8.3z" />
        </svg>
      </a>
    </>
  );
}
