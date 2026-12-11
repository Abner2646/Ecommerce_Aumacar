// Ficha 2 · Noche
// Oscura e inmersiva: la foto a pantalla completa con el precio en un panel de vidrio, las cifras en
// una franja, la galería como carrusel horizontal, los colores como protagonistas, el equipamiento
// desplegable y un cierre con la foto de fondo. Colores y letra de la marca (azul Subaru / rojo Suzuki).

import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ArrowLeft, MessageCircle, ChevronDown, Check, ShieldCheck, Wallet, RefreshCcw, Play } from 'lucide-react';
import WhatsAppFlotante from '../public/WhatsAppFlotante';
import Visor from './Visor';
import {
  temaDe, fichaTecnica, equipamientoPorTipo, useColorYFotos, useCompra, precioUSD, cld, nombreModelo, etiqueta, useAparicion,
} from './fichaComun';

/* Carrusel horizontal con barra de progreso y flechas */
function Carrusel({ fotos, alAbrir, titulo }) {
  const pista = useRef(null);
  const [avance, setAvance] = useState(0);
  useEffect(() => {
    const el = pista.current;
    if (!el) return undefined;
    const medir = () => setAvance(el.scrollWidth > el.clientWidth ? el.scrollLeft / (el.scrollWidth - el.clientWidth) : 1);
    medir();
    el.addEventListener('scroll', medir, { passive: true });
    window.addEventListener('resize', medir);
    return () => { el.removeEventListener('scroll', medir); window.removeEventListener('resize', medir); };
  }, [fotos]);
  const mover = (dir) => {
    const el = pista.current;
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' });
  };
  return (
    <div className="c2-carrusel">
      <div className="c2-pista" ref={pista}>
        {fotos.map((f, i) => (
          <button key={f.id || f.url} type="button" className="c2-diapo" onClick={() => alAbrir(i)} aria-label={`Ver foto ${i + 1} de ${titulo} en grande`}>
            <img src={cld(f.url, 1400)} alt={f.alt || ''} loading={i < 2 ? 'eager' : 'lazy'} />
            <span className="c2-diapo-num">{String(i + 1).padStart(2, '0')}</span>
          </button>
        ))}
      </div>
      <button type="button" className="c2-lado c2-lado--izq" onClick={() => mover(-1)} disabled={avance <= 0.01} aria-label="Fotos anteriores"><ArrowLeft size={20} /></button>
      <button type="button" className="c2-lado c2-lado--der" onClick={() => mover(1)} disabled={avance >= 0.99} aria-label="Fotos siguientes"><ArrowRight size={20} /></button>
    </div>
  );
}

export default function Ficha2Noche({ vehiculo: v }) {
  const raiz = useRef(null);
  useAparicion(raiz);
  const { colores, color, elegir, fotos } = useColorYFotos(v);
  const { nombre, comprar, whatsapp, alTocarWhatsapp } = useCompra(v, 'ficha_noche');
  const [visor, setVisor] = useState(null);
  const [abierto, setAbierto] = useState(0);
  const modelo = nombreModelo(v.modelo);
  const tecnica = fichaTecnica(v);
  const grupos = useMemo(() => equipamientoPorTipo(v.caracteristicas), [v.caracteristicas]);
  const videos = v.videos || [];
  const portada = fotos[0];
  const fondoCierre = fotos[fotos.length > 2 ? 2 : fotos.length - 1];

  return (
    <main className={`fv c2 fv--${temaDe(v)}`} ref={raiz}>
      {/* ───────── Portada a pantalla completa ───────── */}
      <section className="c2-portada" data-nav-tema="noche">
        {portada ? <img key={portada.url} className="c2-portada-foto" src={cld(portada.url, 2200)} alt={portada.alt || nombre} /> : null}
        <div className="c2-portada-velo" aria-hidden="true" />
        <div className="fv-contenedor c2-portada-in">
          <nav className="c2-migas" aria-label="Estás en">
            <Link to="/">Inicio</Link><span aria-hidden="true">/</span>
            {v.marca?.slug ? <Link to={`/marca/${v.marca.slug}`}>{v.marca.nombre}</Link> : <span>{v.marca?.nombre}</span>}
            <span aria-hidden="true">/</span><span aria-current="page">{modelo}</span>
          </nav>
          <div className="c2-portada-pie">
            <div className="c2-titular">
              <p className="c2-sobre">{v.marca?.nombre} · {v.año}{v.destacado ? <span className="c2-insignia">Más vendido</span> : null}</p>
              <h1 className="c2-nombre">{modelo}</h1>
              <p className="c2-version">{(v.version || '').trim()}</p>
            </div>
            <aside className="c2-vidrio" aria-label="Comprar">
              <span className="c2-rotulo">Precio de lista</span>
              <strong className="c2-precio">{precioUSD(v.precio)}{Number(v.precio) ? <small>USD</small> : null}</strong>
              <div className="c2-chips">
                {v.categoria ? <span>{etiqueta(v.categoria)}</span> : null}
                {v.traccion ? <span>{etiqueta(v.traccion)}</span> : null}
                {Number(v.stock) > 0 ? <span className="c2-stock">Entrega inmediata</span> : null}
              </div>
              <button type="button" className="c2-btn c2-btn--acento" onClick={comprar}>Quiero comprarlo <ArrowRight size={17} aria-hidden="true" /></button>
              <a href={whatsapp(color?.nombre)} target="_blank" rel="noopener noreferrer" className="c2-btn c2-btn--vidrio" onClick={alTocarWhatsapp}>
                <MessageCircle size={17} aria-hidden="true" /> Consultar por WhatsApp
              </a>
            </aside>
          </div>
        </div>
      </section>

      {/* ───────── Franja de cifras ───────── */}
      {tecnica.length ? (
        <section className="c2-franja" aria-label="Ficha técnica">
          <div className="fv-contenedor">
            <ul className="c2-cifras">
              {tecnica.map(({ Icon, rotulo, valor }, i) => (
                <li key={rotulo} data-aparece style={{ '--i': i % 4 }}>
                  <Icon size={18} strokeWidth={1.6} aria-hidden="true" />
                  <span>{rotulo}</span>
                  <strong>{valor}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ───────── Galería ───────── */}
      {fotos.length > 1 ? (
        <section className="c2-seccion">
          <div className="fv-contenedor">
            <div className="c2-cabecera" data-aparece>
              <span className="c2-kicker">Galería · {fotos.length} fotos</span>
              <h2 className="c2-h2">Cada ángulo del <em>{modelo}</em></h2>
            </div>
          </div>
          <Carrusel fotos={fotos} alAbrir={setVisor} titulo={nombre} />
        </section>
      ) : null}

      {/* ───────── Colores ───────── */}
      {colores.length ? (
        <section className="c2-seccion">
          <div className="fv-contenedor c2-colores">
            <div className="c2-cabecera" data-aparece>
              <span className="c2-kicker">Colores</span>
              <h2 className="c2-h2">Elegí el tuyo</h2>
              <p className="c2-color-nombre" aria-live="polite">{color ? color.nombre : `${colores.length} colores disponibles`}</p>
            </div>
            <div className="c2-paleta" role="group" aria-label="Colores">
              {colores.map((c) => {
                const si = String(color?.colorId) === String(c.colorId);
                return (
                  <button key={c.colorId} type="button" aria-pressed={si} className={si ? 'is-si' : ''} onClick={() => elegir(c.colorId)} style={{ '--m': c.codigoHex || '#ccc' }}>
                    <span className="c2-gota" aria-hidden="true" />
                    <span className="c2-gota-nombre">{c.nombre}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── Equipamiento ───────── */}
      {grupos.length ? (
        <section className="c2-seccion">
          <div className="fv-contenedor c2-equipo">
            <div className="c2-cabecera" data-aparece>
              <span className="c2-kicker">Equipamiento</span>
              <h2 className="c2-h2">Viene con <em>todo</em></h2>
            </div>
            <div className="c2-acordeon">
              {grupos.map((g, i) => {
                const si = abierto === i;
                return (
                  <div key={g.valor} className={`c2-pliegue ${si ? 'is-si' : ''}`}>
                    <button type="button" aria-expanded={si} onClick={() => setAbierto(si ? -1 : i)}>
                      <span className="c2-pliegue-num">{String(i + 1).padStart(2, '0')}</span>
                      <span className="c2-pliegue-titulo">{g.texto}</span>
                      <span className="c2-pliegue-cant">{g.items.length}</span>
                      <ChevronDown size={20} aria-hidden="true" />
                    </button>
                    <div className="c2-pliegue-cuerpo">
                      <ul>
                        {g.items.map((c) => <li key={c.id}><Check size={15} strokeWidth={2.4} aria-hidden="true" />{c.nombre}</li>)}
                      </ul>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── Videos ───────── */}
      {videos.length ? (
        <section className="c2-seccion">
          <div className="fv-contenedor">
            <div className="c2-cabecera" data-aparece>
              <span className="c2-kicker">En video</span>
              <h2 className="c2-h2">En <em>movimiento</em></h2>
            </div>
            <div className="c2-videos">
              {videos.map((vid) => (
                <figure key={vid.id} data-aparece>
                  <video src={vid.urlVideo} poster={vid.urlThumbnail || undefined} controls playsInline preload="metadata" />
                  {vid.titulo ? <figcaption><Play size={14} aria-hidden="true" /> {vid.titulo}</figcaption> : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── Cierre ───────── */}
      <section className="c2-cierre" data-nav-tema="noche">
        {fondoCierre ? <img className="c2-cierre-foto" src={cld(fondoCierre.url, 2000)} alt="" aria-hidden="true" loading="lazy" /> : null}
        <div className="c2-cierre-velo" aria-hidden="true" />
        <div className="fv-contenedor c2-cierre-in" data-aparece>
          <span className="c2-kicker">Tu próximo {v.marca?.nombre}</span>
          <h2 className="c2-cierre-titulo">Manejalo <em>vos.</em></h2>
          <div className="c2-cierre-botones">
            <button type="button" className="c2-btn c2-btn--acento" onClick={comprar}>Quiero comprarlo <ArrowRight size={17} aria-hidden="true" /></button>
            <a href={whatsapp(color?.nombre)} target="_blank" rel="noopener noreferrer" className="c2-btn c2-btn--vidrio" onClick={alTocarWhatsapp}>
              <MessageCircle size={17} aria-hidden="true" /> Coordinar test drive
            </a>
          </div>
          <ul className="c2-ventajas">
            <li><ShieldCheck size={17} aria-hidden="true" /> Garantía oficial</li>
            <li><Wallet size={17} aria-hidden="true" /> Financiación</li>
            <li><RefreshCcw size={17} aria-hidden="true" /> Tomamos tu usado</li>
          </ul>
        </div>
      </section>

      {/* Barra de compra fija en el celular */}
      <div className="c2-barra-movil">
        <span><small>{modelo}</small>{precioUSD(v.precio)}</span>
        <button type="button" className="c2-btn c2-btn--acento" onClick={comprar}>Comprar</button>
      </div>

      <Visor fotos={fotos} indice={visor} setIndice={setVisor} titulo={nombre} />
      <WhatsAppFlotante origen="ficha_noche" sinGlobo />
    </main>
  );
}
