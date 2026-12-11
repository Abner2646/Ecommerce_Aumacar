// /src/pages/public/plantilla1.jsx
// Plantilla 1 · Subaru: la página de marca hecha como la home, en azul y con la letra de Subaru (Avenir).
import React from 'react';
import MarcaHome from './MarcaHome';

export default function Plantilla1({ marca }) {
  return <MarcaHome marca={marca} tema="azul" />;
}
