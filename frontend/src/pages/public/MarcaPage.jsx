// /src/pages/public/MarcaPage.jsx 

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { marcasApi } from '../../api/marcas.api';
import { Link } from 'react-router-dom';
import { trackViewMarca } from '../../services/analytics';
import '../../styles/pages/fichaVehiculo.css';

// Fuera del componente: si se crean en cada render, la plantilla se vuelve a montar entera
// Mientras carga: el esqueleto del hero oscuro de la marca (sin salto de blanco a negro)
export const CargandoMarca = ({ etiqueta }) => (
  <main className="fv-estado fv-estado--oscuro" aria-busy="true" aria-label={etiqueta}>
    <div className="fv-estado-esqueleto fv-estado-esqueleto--hero" />
  </main>
);

const Plantilla1 = React.lazy(() => import('./plantilla1'));
const Plantilla2 = React.lazy(() => import('./plantilla2'));

const MarcaPage = () => {
  const { t } = useTranslation();
  const { slug } = useParams();
  const [marca, setMarca] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    setError(null);
    marcasApi.getBySlug(slug)
      .then(data => {
        setMarca(data.marca || null);
        setLoading(false);
      })
      .catch(err => {
        setError(err.message || t('marcaPage.error'));
        setLoading(false);
      });
  }, [slug, t]);

  // Meta Pixel: ViewContent al entrar a la página de una marca
  useEffect(() => {
    if (marca?.nombre) trackViewMarca(marca.nombre);
  }, [marca]);

  if (loading) return <CargandoMarca etiqueta={t('marcaPage.loading')} />;
  if (error || !marca) {
    return (
      <main className="fv-estado">
        <div className="fv-estado-caja">
          <p className="fv-estado-titulo">{error ? 'No pudimos cargar la marca' : t('marcaPage.notFound')}</p>
          <p>{error ? 'Probá de nuevo en unos segundos.' : 'Puede que el enlace esté mal escrito o que la marca ya no esté disponible.'}</p>
          <Link to="/" className="fv-btn fv-btn--oscuro">Volver al inicio</Link>
        </div>
      </main>
    );
  }

  // Selección de plantilla según marca.plantilla: 2 = Suzuki (roja); cualquier otro valor = 1, Subaru (azul)
  const PlantillaComponent = Number(marca.plantilla) === 2 ? Plantilla2 : Plantilla1;

  return (
    <React.Suspense fallback={<CargandoMarca etiqueta={t('marcaPage.loadingTemplate')} />}>
      <PlantillaComponent marca={marca} />
    </React.Suspense>
  );
};

export default MarcaPage;