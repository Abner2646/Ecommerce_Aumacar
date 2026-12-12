// /src/pages/public/MarcaHome.jsx
//
// La página de una marca, hecha con las MISMAS piezas que la home (Home.jsx, HomeSecciones.jsx,
// homeDG.css): portada con video, tarjetas de modelos, financiación, beneficios y ubicación.
// Lo único que cambia es el color y la letra de los títulos (styles/pages/marcaHome.css):
//   tema "azul" = Subaru (plantilla 1) · tema "rojo" = Suzuki (plantilla 2).

import React, { useEffect, useMemo, useRef } from 'react';
import { Phone, Mountain, Cog, ShieldCheck, Fuel, BadgeCheck, Wallet } from 'lucide-react';
import { useVehiculos } from '../../hooks/useVehiculos';
import { Destacados, Financiacion, Ubicacion } from '../../components/public/HomeSecciones';
import PlanCanje from '../../components/public/PlanCanje';
import WhatsAppFlotante from '../../components/public/WhatsAppFlotante';
import { useReveal, Beneficios } from './Home';
import { trackContacto } from '../../services/analytics';
import { scrollSuaveA } from '../../utils/scrollSuave';
import { waLink, cld, ordenarModelos, TELEFONO_URL } from './marcaComun';
import '../../styles/pages/homeDG.css';
import '../../styles/pages/anchoSecciones.css';
import '../../styles/pages/marcaHome.css';

const esCelular = () => window.matchMedia('(hover: none) and (pointer: coarse)').matches
  || /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

/* "Por qué Subaru / Suzuki": lo que hace única a cada marca (reemplaza al "Por qué elegirnos" de la home) */
const ADN_MARCA = {
  subaru: [
    { Icon: Mountain, titulo: 'Tracción integral simétrica', texto: 'Symmetrical AWD de serie: más agarre y estabilidad en ruta, lluvia, ripio o nieve.' },
    { Icon: Cog, titulo: 'Motor Boxer', texto: 'Centro de gravedad más bajo y menos vibraciones: más equilibrio y mejor manejo.' },
    { Icon: ShieldCheck, titulo: 'Seguridad EyeSight', texto: 'Cámaras que asisten el frenado, mantienen el carril y ajustan la velocidad por vos.' },
  ],
  suzuki: [
    { Icon: Fuel, titulo: 'Bajo consumo', texto: 'Motores livianos y eficientes que rinden más en la ciudad y en la ruta.' },
    { Icon: BadgeCheck, titulo: 'Confiabilidad japonesa', texto: 'Mecánica simple y probada, pensada para durar muchos años sin sorpresas.' },
    { Icon: Wallet, titulo: 'Mantenimiento económico', texto: 'Service y repuestos accesibles: tu auto cuesta poco de mantener.' },
  ],
};

/* Portada: la misma de la home, con el video de la marca */
function Portada({ marca }) {
  const videoRef = useRef(null);
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return undefined;
    const mostrar = () => { video.style.opacity = '1'; if (video.paused) video.play().catch(() => {}); };
    video.addEventListener('canplay', mostrar);
    if (video.readyState >= 3) mostrar(); else video.play().catch(() => {});
    return () => video.removeEventListener('canplay', mostrar);
  }, [marca.videoPortada]);

  const quieroComprar = (e) => {
    if (esCelular()) { trackContacto('telefono', 'marca_portada'); return; }
    e.preventDefault();
    trackContacto('whatsapp', 'marca_portada');
    window.open(waLink(`Hola Aumacar! Quiero comprar un ${marca.nombre}.`), '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="dg-hero" aria-label={`Portada ${marca.nombre}`}>
      <div className="dg-hero-sticky">
        <div className="dg-hero-media" aria-hidden="true">
          {marca.fotoPresentacion && <img src={cld(marca.fotoPresentacion, 1920)} alt="" className="dg-hero-img" />}
          {marca.videoPortada && <video ref={videoRef} src={marca.videoPortada} className="dg-hero-img dg-hero-video" autoPlay muted playsInline loop preload="auto" />}
        </div>
        <div className="dg-hero-veil" aria-hidden="true"></div>
        <div className="dg-hero-scrim" aria-hidden="true"></div>

        <div className="dg-container dg-hero-content">
          <div className="dg-hero-text">
            <p className="dg-hero-eyebrow">
              <span className="dg-hero-eyebrow-line" aria-hidden="true"></span>
              Concesionario oficial
              <span className="dg-hero-eyebrow-marcas">{marca.nombre}</span>
            </p>
            <h1 className="dg-hero-title">
              <span className="dg-hero-title-line">Tu próximo</span>
              <br />
              <span className="dg-accent-text dg-hero-title-line dg-hero-title-line--2">{marca.nombre}</span>
            </h1>
            <p className="dg-hero-sub">
              {marca.descripcion ? `${marca.descripcion.replace(/\.$/, '')}. ` : ''}Te asesoramos para que elijas el {marca.nombre} ideal y lo financies a tu medida.
            </p>
            <div className="dg-actions">
              <button type="button" className="dg-btn dg-btn--gradient dg-hero-cta dg-hero-cta--solo" onClick={() => scrollSuaveA('modelos', 70)}>
                Ver modelos
              </button>
              <a href={TELEFONO_URL} className="dg-btn dg-btn--glass dg-hero-cta dg-hero-cta--wa" onClick={quieroComprar}>
                <span className="dg-hero-cta-ico" aria-hidden="true"><Phone size={15} strokeWidth={2.2} /></span>
                Quiero comprar
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default function MarcaHome({ marca, tema }) {
  const { data, isLoading } = useVehiculos({ marcaId: marca?.id });
  const modelos = useMemo(() => ordenarModelos((data?.vehiculos || []).filter((v) => v.disponible !== false)), [data]);
  useReveal();

  // "Contacto" en la navbar lleva a la ubicación, como en la home
  useEffect(() => {
    const ir = () => scrollSuaveA('ubicacion', 70);
    window.addEventListener('scrollToContacto', ir);
    return () => window.removeEventListener('scrollToContacto', ir);
  }, []);

  if (!marca) return null;
  const adn = ADN_MARCA[(marca.slug || marca.nombre || '').toLowerCase()];
  return (
    <main className={`dg-home dg-marca dg-marca--${tema}`}>
      <Portada marca={marca} />
      <Destacados
        id="modelos"
        vehiculos={modelos}
        cargando={isLoading}
        kicker={`Modelos ${marca.nombre}`}
        titulo="Nuestros"
        remate="modelos"
        cartelSoloDestacados
        parejo
      />
      <Financiacion video={marca.videoPortada || undefined} poster={marca.videoPortada ? cld(marca.fotoPresentacion, 1600) || undefined : undefined} />
      <PlanCanje marca={marca.nombre} />
      {adn ? <Beneficios id="por-que" kicker={`El ADN ${marca.nombre}`} titulo={`Por qué ${marca.nombre}`} items={adn} /> : <Beneficios />}
      <Ubicacion />
      <WhatsAppFlotante origen={`marca_${(marca.slug || marca.nombre || '').toLowerCase()}`} />
    </main>
  );
}
