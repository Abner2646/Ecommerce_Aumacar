// /src/pages/public/MarcaPage.jsx 

import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { marcasApi } from '../../api/marcas.api';
import { trackViewMarca } from '../../services/analytics';

// Fuera del componente: si se crean en cada render, la plantilla se vuelve a montar entera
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

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-white"><div className="text-2xl text-gray-400 font-light tracking-wider animate-pulse">{t('marcaPage.loading')}</div></div>;
  if (error) return <div style={{color:'red',padding:'2rem'}}>{error}</div>;
  if (!marca) return <div className="min-h-screen flex items-center justify-center bg-white"><div className="text-2xl text-gray-600">{t('marcaPage.notFound')}</div></div>;

  // Selección de plantilla según marca.plantilla: 2 = Suzuki (roja); cualquier otro valor = 1, Subaru (azul)
  const PlantillaComponent = Number(marca.plantilla) === 2 ? Plantilla2 : Plantilla1;

  return (
    <React.Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-white"><div className="text-2xl text-gray-400 font-light tracking-wider animate-pulse">{t('marcaPage.loadingTemplate')}</div></div>}>
      <PlantillaComponent marca={marca} />
    </React.Suspense>
  );
};

export default MarcaPage;