// Ficha 1 · Showroom
// La galería grande al lado del panel de compra (que acompaña al bajar), la ficha técnica en tarjetas,
// el equipamiento por pestañas y un cierre para comprar. Estética de la home; colores y letra de la marca.

import React, { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft, ChevronRight, Expand, MessageCircle, ArrowRight, ShieldCheck, Wallet, RefreshCcw, Check, Phone, MapPin, Play,
} from 'lucide-react';
import WhatsAppFlotante from '../public/WhatsAppFlotante';
import Visor from './Visor';
import {
  temaDe, fichaTecnica, equipamientoPorTipo, useColorYFotos, useCompra, precioUSD, cld, nombreModelo, etiqueta, useAparicion,
  TELEFONO_URL, TELEFONO_TEXTO, DIRECCION, MAPS_URL,
} from './fichaComun';

function Galeria({ fotos, titulo, alAbrir }) {
  const [i, setI] = useState(0);
  const tira = useRef(null);
  const toque = useRef(null);
  const indice = Math.min(i, Math.max(fotos.length - 1, 0));
  const ir = (n) => {
    const nuevo = (n + fotos.length) % fotos.length;
    setI(nuevo);
    const el = tira.current?.children[nuevo];
    if (el && tira.current) tira.current.scrollTo({ left: el.offsetLeft - tira.current.clientWidth / 2 + el.clientWidth / 2, behavior: 'smooth' });
  };
  if (!fotos.length) return <div className="f1-galeria-vacia">Fotos en camino</div>;
  const foto = fotos[indice];
  return (
    <div className="f1-galeria">
      <div className="f1-escena"
        onTouchStart={(e) => { toque.current = e.touches[0].clientX; }}
        onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - (toque.current ?? 0); if (Math.abs(d) > 45) ir(indice + (d > 0 ? -1 : 1)); }}>
        <img key={foto.id || foto.url} src={cld(foto.url, 1600)} alt={foto.alt || titulo} className="f1-escena-foto" />
        <button type="button" className="f1-ampliar" onClick={() => alAbrir(indice)} aria-label="Ver la foto en grande"><Expand size={17} /> <span>Ver en grande</span></button>
        {fotos.length > 1 ? (
          <>
            <button type="button" className="f1-lado f1-lado--izq" onClick={() => ir(indice - 1)} aria-label="Foto anterior"><ChevronLeft size={22} /></button>
            <button type="button" className="f1-lado f1-lado--der" onClick={() => ir(indice + 1)} aria-label="Foto siguiente"><ChevronRight size={22} /></button>
            <span className="f1-contador">{indice + 1} / {fotos.length}</span>
          </>
        ) : null}
      </div>
      {fotos.length > 1 ? (
        <div className="f1-miniaturas" ref={tira}>
          {fotos.map((f, n) => (
            <button key={f.id || f.url} type="button" onClick={() => ir(n)} className={n === indice ? 'is-activa' : ''} aria-label={`Foto ${n + 1}`} aria-current={n === indice}>
              <img src={cld(f.url, 300)} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

export default function Ficha1Showroom({ vehiculo: v }) {
  const raiz = useRef(null);
  useAparicion(raiz);
  const { colores, color, elegir, fotos } = useColorYFotos(v);
  const { nombre, comprar, whatsapp, alTocarWhatsapp } = useCompra(v, 'ficha_showroom');
  const [visor, setVisor] = useState(null);
  const tecnica = fichaTecnica(v);
  const grupos = useMemo(() => equipamientoPorTipo(v.caracteristicas), [v.caracteristicas]);
  const [pestana, setPestana] = useState(null);
  const grupo = grupos.find((g) => g.valor === pestana) || grupos[0];
  const modelo = nombreModelo(v.modelo);
  const videos = v.videos || [];

  return (
    <main className={`fv f1 fv--${temaDe(v)}`} ref={raiz}>
      {/* ───────── Galería + panel de compra ───────── */}
      <section className="f1-arriba">
        <div className="fv-contenedor">
          <nav className="fv-migas" aria-label="Estás en">
            <Link to="/">Inicio</Link><span aria-hidden="true">/</span>
            {v.marca?.slug ? <Link to={`/marca/${v.marca.slug}`}>{v.marca.nombre}</Link> : <span>{v.marca?.nombre}</span>}
            <span aria-hidden="true">/</span><span aria-current="page">{modelo}</span>
          </nav>

          <div className="f1-grilla">
            <Galeria fotos={fotos} titulo={nombre} alAbrir={setVisor} />

            <aside className="f1-panel" aria-label="Comprar">
              <div className="f1-panel-marca">
                {v.marca?.logo ? <img src={v.marca.logo} alt="" /> : null}
                <span>{v.marca?.nombre} · {v.año}</span>
              </div>
              <h1 className="f1-nombre">{modelo}</h1>
              <p className="f1-version">{(v.version || '').trim()}</p>
              <div className="fv-chips">
                {v.destacado ? <span className="fv-chip fv-chip--acento">Más vendido</span> : null}
                {v.categoria ? <span className="fv-chip">{etiqueta(v.categoria)}</span> : null}
                {v.combustible ? <span className="fv-chip">{etiqueta(v.combustible)}</span> : null}
              </div>

              <div className="f1-precio">
                <span className="fv-rotulo">Precio de lista</span>
                <strong>{precioUSD(v.precio)}</strong>
                {Number(v.precio) ? <span className="f1-precio-moneda">USD</span> : null}
              </div>

              {colores.length > 0 ? (
                <div className="fv-colores">
                  <p className="fv-rotulo">Color: <b>{color ? color.nombre : 'elegí uno'}</b></p>
                  <div className="fv-muestras" role="group" aria-label="Colores">
                    {colores.map((c) => (
                      <button key={c.colorId} type="button" title={c.nombre} aria-label={c.nombre} aria-pressed={String(color?.colorId) === String(c.colorId)}
                        className={String(color?.colorId) === String(c.colorId) ? 'is-elegido' : ''} style={{ '--muestra': c.codigoHex || '#ccc' }} onClick={() => elegir(c.colorId)}>
                        <span />
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="f1-acciones">
                <button type="button" className="fv-btn fv-btn--acento fv-btn--ancho" onClick={comprar}>Quiero comprarlo <ArrowRight size={17} aria-hidden="true" /></button>
                <a href={whatsapp(color?.nombre)} target="_blank" rel="noopener noreferrer" className="fv-btn fv-btn--borde fv-btn--ancho" onClick={alTocarWhatsapp}>
                  <MessageCircle size={17} aria-hidden="true" /> Consultar por WhatsApp
                </a>
              </div>

              <ul className="f1-confianza">
                <li><ShieldCheck size={16} aria-hidden="true" /> Garantía oficial de fábrica</li>
                <li><Wallet size={16} aria-hidden="true" /> Financiación a tu medida</li>
                <li><RefreshCcw size={16} aria-hidden="true" /> Tomamos tu usado</li>
              </ul>
            </aside>
          </div>
        </div>
      </section>

      {/* ───────── Ficha técnica ───────── */}
      {tecnica.length > 0 ? (
        <section className="fv-seccion">
          <div className="fv-contenedor">
            <div className="fv-cabecera" data-aparece>
              <span className="fv-kicker">Ficha técnica</span>
              <h2 className="fv-h2">Lo que hay <span className="fv-acento-texto">debajo del capó</span></h2>
            </div>
            <ul className="f1-tecnica">
              {tecnica.map(({ Icon, rotulo, valor }, n) => (
                <li key={rotulo} data-aparece style={{ '--i': n % 4 }}>
                  <span className="f1-tecnica-icono" aria-hidden="true"><Icon size={20} strokeWidth={1.8} /></span>
                  <span className="fv-rotulo">{rotulo}</span>
                  <strong>{valor}</strong>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ───────── Equipamiento ───────── */}
      {grupos.length > 0 ? (
        <section className="fv-seccion fv-seccion--gris">
          <div className="fv-contenedor">
            <div className="fv-cabecera" data-aparece>
              <span className="fv-kicker">Equipamiento</span>
              <h2 className="fv-h2">Todo lo que <span className="fv-acento-texto">trae de serie</span></h2>
            </div>
            <div className="f1-pestanas" role="tablist" aria-label="Tipo de equipamiento">
              {grupos.map((g) => (
                <button key={g.valor} type="button" role="tab" aria-selected={g.valor === grupo.valor} className={g.valor === grupo.valor ? 'is-activa' : ''} onClick={() => setPestana(g.valor)}>
                  {g.texto} <span>{g.items.length}</span>
                </button>
              ))}
            </div>
            <ul className="f1-equipo" role="tabpanel" key={grupo.valor}>
              {grupo.items.map((c) => (
                <li key={c.id}>
                  <span className="f1-equipo-icono" aria-hidden="true">{c.icono ? <i className={`fa-solid ${c.icono}`} /> : <Check size={16} />}</span>
                  {c.nombre}
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}

      {/* ───────── Videos ───────── */}
      {videos.length > 0 ? (
        <section className="fv-seccion">
          <div className="fv-contenedor">
            <div className="fv-cabecera" data-aparece>
              <span className="fv-kicker">En video</span>
              <h2 className="fv-h2">Miralo <span className="fv-acento-texto">en movimiento</span></h2>
            </div>
            <div className="fv-videos">
              {videos.map((vid) => (
                <figure key={vid.id} className="fv-video" data-aparece>
                  <video src={vid.urlVideo} poster={vid.urlThumbnail || undefined} controls playsInline preload="metadata" />
                  {vid.titulo ? <figcaption><Play size={14} aria-hidden="true" /> {vid.titulo}</figcaption> : null}
                </figure>
              ))}
            </div>
          </div>
        </section>
      ) : null}

      {/* ───────── Cierre ───────── */}
      <section className="fv-seccion" id="contacto-marca">
        <div className="fv-contenedor">
          <div className="f1-cierre" data-nav-tema="noche">
            {fotos[0] ? <img className="f1-cierre-foto" src={cld(fotos[0].url, 1400)} alt="" aria-hidden="true" /> : null}
            <div className="f1-cierre-texto" data-aparece>
              <span className="fv-kicker fv-kicker--claro">Tu próximo {v.marca?.nombre}</span>
              <h2 className="fv-h2 fv-h2--blanco">¿Te lo llevás? <span className="fv-acento-texto--claro">Te asesoramos</span></h2>
              <p>Reservalo online o escribinos: coordinamos test drive, financiación y la toma de tu usado.</p>
              <div className="fv-fila-botones">
                <button type="button" className="fv-btn fv-btn--blanco" onClick={comprar}>Quiero comprarlo <ArrowRight size={17} aria-hidden="true" /></button>
                <a href={whatsapp(color?.nombre)} target="_blank" rel="noopener noreferrer" className="fv-btn fv-btn--vidrio" onClick={alTocarWhatsapp}><MessageCircle size={17} aria-hidden="true" /> WhatsApp</a>
              </div>
            </div>
            <ul className="f1-cierre-datos">
              <li><a href={TELEFONO_URL}><Phone size={17} aria-hidden="true" /><span><small>Llamanos</small>{TELEFONO_TEXTO}</span></a></li>
              <li><a href={MAPS_URL} target="_blank" rel="noopener noreferrer"><MapPin size={17} aria-hidden="true" /><span><small>Visitanos</small>{DIRECCION}</span></a></li>
            </ul>
          </div>
        </div>
      </section>

      {/* Barra de compra fija en el celular */}
      <div className="fv-barra-movil" aria-label="Comprar">
        <span><small>{modelo}</small>{precioUSD(v.precio)}</span>
        <button type="button" className="fv-btn fv-btn--acento" onClick={comprar}>Comprar</button>
      </div>

      <Visor fotos={fotos} indice={visor} setIndice={setVisor} titulo={nombre} />
      <WhatsAppFlotante origen="ficha_showroom" sinGlobo />
    </main>
  );
}
