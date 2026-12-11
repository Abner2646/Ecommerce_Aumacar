// /src/components/admin/VehiculoForm/Step3Images.jsx
// Paso 3: las fotos, generales o de cada color (estética bento de Manteca).

import React, { useRef, useState } from 'react';
import { GalleryHorizontal as Images, UploadCloud, Star, X, Trash2, AlertTriangle } from 'lucide-react';
import { Aviso, Chip, cn } from '../../bento';
import { Paso } from './Paso';

const Step3Images = ({ data, onNext, onBack, selectedColores = [], existingImages = [], onDeleteExisting, isSubmitting = false }) => {
  const [imagenes, setImagenes] = useState(data?.images || []);
  const [colorActivo, setColorActivo] = useState(null); // null = generales
  const [arrastrando, setArrastrando] = useState(false);
  const [sinFotosOk, setSinFotosOk] = useState(false);
  const entrada = useRef(null);

  const agrupar = (lista) => lista.reduce((acc, img) => { const k = img.colorVehiculoId || 'generic'; (acc[k] = acc[k] || []).push(img); return acc; }, {});
  const guardadasPorColor = agrupar(existingImages);
  const nuevasPorColor = agrupar(imagenes);
  const clave = colorActivo || 'generic';
  const cuenta = (k) => (guardadasPorColor[k]?.length || 0) + (nuevasPorColor[k]?.length || 0);
  const total = imagenes.length + existingImages.length;

  const sumar = (archivos) => {
    const lista = Array.from(archivos || []).filter((f) => f.type.startsWith('image/'));
    if (!lista.length) return;
    setImagenes((prev) => [...prev, ...lista.map((file, i) => ({
      id: `new-${Date.now()}-${i}`, file, preview: URL.createObjectURL(file), colorVehiculoId: colorActivo,
      esPrincipal: prev.length === 0 && existingImages.length === 0 && i === 0,
    }))]);
    setSinFotosOk(false);
  };

  const nombreColor = (id) => (id ? selectedColores.find((c) => c.colorVehiculoId === id)?.nombre || 'Sin color' : 'Fotos generales');

  const alEnviar = (e) => {
    e.preventDefault();
    if (total === 0 && !sinFotosOk) { setSinFotosOk(true); return; }
    onNext({ images: imagenes });
  };

  const Pestana = ({ id, texto, hex }) => {
    const activa = colorActivo === id;
    const n = cuenta(id || 'generic');
    return (
      <button type="button" onClick={() => setColorActivo(id)} aria-pressed={activa}
        className={cn('inline-flex h-10 shrink-0 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-all bento-tactil-44', activa ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200 hover:shadow-md')}>
        {hex ? <span className="size-3.5 rounded-full ring-1 ring-inset ring-black/10" style={{ backgroundColor: hex }} aria-hidden="true" /> : <Images size={15} aria-hidden="true" />}
        {texto}
        {n > 0 ? <span className={cn('rounded-full px-1.5 text-[11px]', activa ? 'bg-white/20' : 'bg-slate-100 text-slate-500')}>{n}</span> : null}
      </button>
    );
  };

  const Miniatura = ({ src, principal, nueva, acciones }) => (
    <li className="group relative aspect-[4/3] overflow-hidden rounded-[18px] bg-slate-100">
      <img src={src} alt="" className="absolute inset-0 size-full object-cover" />
      <span className="absolute left-2 top-2 flex gap-1">
        {principal ? <Chip tono="naranja" icono={Star} className="bg-white/95">Principal</Chip> : null}
        {nueva ? <Chip tono="azul" className="bg-white/95">Nueva</Chip> : null}
      </span>
      <span className="absolute right-2 top-2 flex gap-1 transition-opacity lg:opacity-0 lg:group-hover:opacity-100">{acciones}</span>
    </li>
  );
  const accionChica = 'grid size-8 place-items-center rounded-full bg-white/95 shadow-sm transition hover:bg-white bento-tactil-44';

  return (
    <Paso
      titulo="Fotos"
      nota={`${total} ${total === 1 ? 'foto' : 'fotos'} · generales o de cada color`}
      icono={Images}
      tono="naranja"
      alEnviar={alEnviar}
      volver={onBack}
      siguiente={sinFotosOk && total === 0 ? 'Seguir sin fotos' : 'Siguiente: videos'}
      enviando={isSubmitting}
    >
      <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <Pestana id={null} texto="Generales" />
        {selectedColores.map((c) => <Pestana key={c.colorVehiculoId} id={c.colorVehiculoId} texto={c.nombre} hex={c.codigoHex} />)}
      </div>

      <button
        type="button"
        onClick={() => entrada.current?.click()}
        onDragOver={(e) => { e.preventDefault(); setArrastrando(true); }}
        onDragLeave={() => setArrastrando(false)}
        onDrop={(e) => { e.preventDefault(); setArrastrando(false); sumar(e.dataTransfer.files); }}
        className={cn('flex w-full flex-col items-center gap-2 rounded-[24px] border-2 border-dashed px-6 py-10 text-center transition-colors', arrastrando ? 'border-slate-900 bg-slate-50' : 'border-slate-200 bg-slate-50/60 hover:border-slate-300 hover:bg-slate-50')}
      >
        <span className="grid size-14 place-items-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-900/5"><UploadCloud size={24} aria-hidden="true" /></span>
        <span className="font-display text-base font-bold text-slate-900">Tocá o arrastrá fotos acá</span>
        <span className="text-[13px] text-slate-500">Van a: <b className="text-slate-700">{nombreColor(colorActivo)}</b>{colorActivo ? '' : ' (interior, motor, detalles)'}</span>
        <span className="text-[11px] text-slate-400">JPG, PNG o WEBP · las grandes se achican solas</span>
        <input ref={entrada} type="file" multiple accept="image/*" className="sr-only" onChange={(e) => { sumar(e.target.files); e.target.value = ''; }} />
      </button>

      {(guardadasPorColor[clave]?.length || 0) + (nuevasPorColor[clave]?.length || 0) === 0 ? (
        <p className="rounded-[20px] bg-slate-50 px-4 py-6 text-center text-[13px] text-slate-500">Todavía no hay fotos en {nombreColor(colorActivo).toLowerCase()}.</p>
      ) : (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
          {(guardadasPorColor[clave] || []).map((img) => (
            <Miniatura key={img.id} src={img.url} principal={img.esPrincipal}
              acciones={onDeleteExisting ? <button type="button" aria-label="Borrar foto" onClick={() => onDeleteExisting(img.id)} className={cn(accionChica, 'text-rose-600')}><Trash2 size={14} aria-hidden="true" /></button> : null} />
          ))}
          {(nuevasPorColor[clave] || []).map((img) => (
            <Miniatura key={img.id} src={img.preview} principal={img.esPrincipal} nueva
              acciones={(
                <>
                  {!img.esPrincipal ? <button type="button" aria-label="Usar como principal" title="Usar como principal" onClick={() => setImagenes((p) => p.map((x) => ({ ...x, esPrincipal: x.id === img.id })))} className={cn(accionChica, 'text-orange-500')}><Star size={14} aria-hidden="true" /></button> : null}
                  <button type="button" aria-label="Quitar foto" onClick={() => setImagenes((p) => p.filter((x) => x.id !== img.id))} className={cn(accionChica, 'text-rose-600')}><X size={14} aria-hidden="true" /></button>
                </>
              )} />
          ))}
        </ul>
      )}

      {selectedColores.length === 0 ? <Aviso icono={Images}>No elegiste colores: todas las fotos van como generales y la ficha no muestra selector de color.</Aviso> : null}
      {sinFotosOk && total === 0 ? <Aviso tono="mal" icono={AlertTriangle}>No cargaste ninguna foto. La ficha se ve vacía sin fotos: tocá “Seguir sin fotos” si igual querés avanzar.</Aviso> : null}
    </Paso>
  );
};

export default Step3Images;
