// /src/pages/public/VehiculoInfo.jsx

import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import '../../styles/pages/fichaVehiculo.css';
import { useTranslation } from 'react-i18next';
import { useVehiculoBySlug } from '../../hooks/useVehiculos';
import { TemplateSelector } from '../../components/vehicle-templates';
import { trackViewVehiculo } from '../../services/analytics';

function VehiculoInfo() {
  const { t } = useTranslation();
  const { nombre } = useParams(); // slug de la URL

  // ✅ CORRECTO: Usar useVehiculoBySlug para obtener vehículo COMPLETO
  const { data, isLoading, error } = useVehiculoBySlug(nombre);

  const vehiculo = data?.vehiculo; // El backend devuelve { vehiculo: {...} }

  // Meta Pixel: ViewContent cuando se abre la ficha de un vehículo
  useEffect(() => {
    if (!vehiculo) return;
    trackViewVehiculo({
      modelo: vehiculo.modelo,
      marca: vehiculo.marca?.nombre,
      precioUSD: Number(vehiculo.precio) || undefined,
    });
  }, [vehiculo]);

  // Mientras carga: el esqueleto de la ficha, sin saltos.
  if (isLoading) {
    return (
      <main className="fv-estado" aria-busy="true" aria-label={t('vehiclePage.loading')}>
        <div className="fv-estado-esqueleto" />
      </main>
    );
  }

  if (error || !vehiculo) {
    return (
      <main className="fv-estado">
        <div className="fv-estado-caja">
          <p className="fv-estado-titulo">{error ? t('vehiclePage.error') : t('vehiclePage.notFound')}</p>
          <p>{error ? (error.message || t('vehiclePage.errorMessage')) : `${t('vehiclePage.notFoundMessage')} "${nombre}"`}</p>
          <Link to="/" className="fv-btn fv-btn--oscuro">Volver al inicio</Link>
        </div>
      </main>
    );
  }

  // Renderizar plantilla
  return <TemplateSelector vehiculo={vehiculo} />;
}

export default VehiculoInfo;