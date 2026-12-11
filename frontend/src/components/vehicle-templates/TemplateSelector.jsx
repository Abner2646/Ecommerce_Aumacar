// /src/components/vehicle-templates/TemplateSelector.jsx
// Elige la ficha del vehículo: 2 = Noche (oscura); cualquier otro valor = 1, Showroom.
// Los colores y la letra salen de la marca (azul Subaru / rojo Suzuki), no de la ficha.

import React from 'react';
import Ficha1Showroom from './Ficha1Showroom';
import Ficha2Noche from './Ficha2Noche';
import '../../styles/pages/fichaVehiculo.css';
import '../../styles/pages/fichas.css';

export default function TemplateSelector({ vehiculo }) {
  if (!vehiculo) return null;
  const Ficha = Number(vehiculo.plantilla) === 2 ? Ficha2Noche : Ficha1Showroom;
  return <Ficha vehiculo={vehiculo} />;
}
