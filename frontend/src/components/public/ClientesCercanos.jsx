// src/components/public/ClientesCercanos.jsx

import { useState, useEffect, useRef } from 'react';
import { MapPin, ArrowLeft, ArrowRight } from 'lucide-react';

const WHATSAPP_ASESOR = `https://wa.me/5492914277849?text=${encodeURIComponent('Hola Aumacar! Vi las entregas en mi zona y quiero hablar con un asesor.')}`;

const ClientesCercanos = () => {
  const [fotos, setFotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [ubicacion, setUbicacion] = useState(null);
  const [indiceActual, setIndiceActual] = useState(0);
  const [timeoutError, setTimeoutError] = useState(false);
  const timeoutRef = useRef(null);
  const [intentos, setIntentos] = useState(0);

  useEffect(() => {
    let cancelado = false;
    const obtenerFotosCercanas = async (reintento = 0) => {
      if (!("geolocation" in navigator)) {
        setError("Tu navegador no soporta geolocalización");
        setLoading(false);
        return;
      }
      try {
        const position = await new Promise((resolve, reject) => {
          navigator.geolocation.getCurrentPosition(resolve, reject, {
            enableHighAccuracy: true,
            timeout: 10000,
            maximumAge: 0
          });
        });
        const { latitude, longitude } = position.coords;
        setUbicacion({ latitud: latitude, longitud: longitude });
        const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3000/api';
        const url = `${API_URL}/fotos-clientes-region/coordenadas?latitud=${latitude}&longitud=${longitude}&radio=250`;
        const response = await fetch(url);
        if (!response.ok) {
          const errorText = await response.text();
          if (response.status === 429) {
            setError("Límite de la API alcanzado (rate limit)");
          } else if (response.status === 403) {
            setError("Acceso prohibido a la API (forbidden)");
          } else {
            setError(`Error al obtener fotos: ${response.status}`);
          }
          setLoading(false);
          return;
        }
        const data = await response.json();
        setFotos(data.fotos || []);
      } catch (err) {
        if (reintento < 2 && !cancelado) {
          setTimeout(() => {
            setIntentos(prev => prev + 1);
            obtenerFotosCercanas(reintento + 1);
          }, 2000);
        } else {
          if (err.code === 1) {
            setError("Permiso de ubicación denegado");
          } else {
            setError("No se pudo obtener la ubicación o hubo un error de red");
          }
          setLoading(false);
        }
      } finally {
        if (!cancelado && !error) setLoading(false);
      }
    };

    timeoutRef.current = setTimeout(() => {
      if (loading) {
        setTimeoutError(true);
      }
    }, 7000);

    obtenerFotosCercanas(0);
    return () => {
      clearTimeout(timeoutRef.current);
      cancelado = true;
    };
  }, []);

  const total = fotos.length;
  const irA = (i) => setIndiceActual((i + total) % total);

  // Mientras busca (o si no hay fotos de la zona) no se muestra nada: así no aparece
  // un bloque gris que después desaparece.
  if (loading || error || !fotos || total === 0) {
    return null;
  }

  const foto = fotos[Math.min(indiceActual, total - 1)];
  const cita = foto.testimonio || foto.textoDescriptivo;
  const detalle = foto.testimonio ? foto.textoDescriptivo : null;
  const lugar = [foto.ciudad, foto.provincia].filter(Boolean).join(', ');
  const inicial = (foto.nombreCliente || foto.ciudad || 'A').trim().charAt(0).toUpperCase();
  const dos = (n) => String(n).padStart(2, '0');

  return (
    <section className="dg-section dg-cc" aria-label="Clientes cerca de ti">
      <div className="dg-container">
        <div className="dg-head dg-head--dark dg-reveal">
          <span className="dg-kicker dg-kicker--dark">En tu región</span>
          <h2 className="dg-h2 dg-h2--dark">Clientes cerca de ti</h2>
          <p className="dg-sub dg-sub--dark">Familias de tu zona que ya confían en nosotros.</p>
        </div>

        <div className="dg-cc-grid dg-reveal">
          {/* Foto grande + miniaturas */}
          <div className="dg-cc-galeria">
            <div className="dg-cc-foto">
              {fotos.map((f, i) => (
                <img key={f.id} src={f.urlImagen} alt={f.textoDescriptivo || `Entrega en ${f.ciudad || 'la zona'}`}
                  loading="lazy" className={i === indiceActual ? 'is-activa' : ''} />
              ))}
              {foto.esReciente && <span className="dg-cc-chip dg-cc-chip--arriba"><i aria-hidden="true"></i>Reciente</span>}
              {foto.distanciaKm != null && (
                <span className="dg-cc-chip dg-cc-chip--abajo">
                  <MapPin size={13} aria-hidden="true" />A {Math.round(foto.distanciaKm)} km de ti
                </span>
              )}
            </div>
            {total > 1 && (
              <div className="dg-cc-minis">
                {fotos.slice(0, 4).map((f, i) => (
                  <button key={f.id} type="button" onClick={() => irA(i)}
                    className={`dg-cc-mini ${i === indiceActual ? 'is-activa' : ''}`}
                    aria-label={`Ver entrega ${i + 1}`} aria-pressed={i === indiceActual}>
                    <img src={f.urlImagen} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Testimonio */}
          <div className="dg-cc-texto">
            <span className="dg-cc-comillas" aria-hidden="true">“</span>
            {cita && <blockquote className="dg-cc-cita">{cita}</blockquote>}
            <div className="dg-cc-persona">
              <span className="dg-cc-avatar" aria-hidden="true">{inicial}</span>
              <span>
                {foto.nombreCliente && <span className="dg-cc-nombre">{foto.nombreCliente}</span>}
                {lugar && <span className="dg-cc-lugar">{lugar}</span>}
              </span>
            </div>
            {detalle && <p className="dg-cc-detalle">{detalle}</p>}
            {total > 1 && (
              <div className="dg-cc-nav">
                <button type="button" className="dg-cc-flecha" onClick={() => irA(indiceActual - 1)} aria-label="Anterior">
                  <ArrowLeft size={16} />
                </button>
                <button type="button" className="dg-cc-flecha dg-cc-flecha--claro" onClick={() => irA(indiceActual + 1)} aria-label="Siguiente">
                  <ArrowRight size={16} />
                </button>
                <span className="dg-cc-cuenta">{dos(indiceActual + 1)} — {dos(total)}</span>
                <span className="dg-cc-barra" aria-hidden="true"><span style={{ width: `${((indiceActual + 1) / total) * 100}%` }}></span></span>
              </div>
            )}
            <div className="dg-cc-pie">
              <p>Unite a nuestra comunidad de clientes satisfechos.</p>
              <a href={WHATSAPP_ASESOR} target="_blank" rel="noopener noreferrer" className="dg-cc-btn">
                Hablar con un asesor <ArrowRight size={16} aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default ClientesCercanos;
