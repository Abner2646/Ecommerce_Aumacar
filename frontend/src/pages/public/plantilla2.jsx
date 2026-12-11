// /src/pages/public/plantilla2.jsx
// Plantilla 2 · Suzuki: la página de marca hecha como la home, en rojo y con la letra de Suzuki.
import React from 'react';
import MarcaHome from './MarcaHome';

export default function Plantilla2({ marca }) {
  return <MarcaHome marca={marca} tema="rojo" />;
}
