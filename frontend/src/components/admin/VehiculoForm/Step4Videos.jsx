// /src/components/admin/VehiculoForm/Step4Videos.jsx
// Paso 4 (opcional): hasta 3 videos, cada uno con su título (estética bento de Manteca).

import React, { useEffect, useRef, useState } from 'react';
import { Film, UploadCloud, Trash2, X, Plus, AlertTriangle } from 'lucide-react';
import { Aviso, Boton, Campo, Area, Chip, cn } from '../../bento';
import { Paso } from './Paso';

const MAX_VIDEOS = 3;
const MAX_MB = 100;
const peso = (b) => (b ? `${(b / (1024 * 1024)).toFixed(1)} MB` : '');

const Step4Videos = ({ data, onNext, onBack, existingVideos = [], onDeleteExisting, isSubmitting = false }) => {
  const [videos, setVideos] = useState(data?.videos || []);
  const [actual, setActual] = useState(null); // el video elegido que falta titular
  const [aviso, setAviso] = useState(null);
  const [confirmarVolver, setConfirmarVolver] = useState(false);
  const entrada = useRef(null);
  const total = videos.length + existingVideos.length;
  const puedeSumar = total < MAX_VIDEOS && !isSubmitting;

  useEffect(() => () => { if (actual?.preview) URL.revokeObjectURL(actual.preview); }, [actual]);

  const elegir = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (!file.type.startsWith('video/')) { setAviso('Elegí un archivo de video (MP4, MOV o WebM).'); return; }
    if (file.size > MAX_MB * 1024 * 1024) { setAviso(`El video pesa ${peso(file.size)}: el máximo es ${MAX_MB} MB.`); return; }
    if (total >= MAX_VIDEOS) { setAviso(`Ya hay ${MAX_VIDEOS} videos, que es el máximo.`); return; }
    setAviso(null);
    setActual({ file, preview: URL.createObjectURL(file), titulo: '', descripcion: '', fileName: file.name, fileSize: file.size });
  };

  const agregar = () => {
    const titulo = actual?.titulo.trim() || '';
    if (titulo.length < 3) { setAviso('Poné un título de al menos 3 letras.'); return; }
    setVideos((p) => [...p, { id: `new-${Date.now()}`, ...actual, titulo: titulo.slice(0, 200), descripcion: actual.descripcion.trim(), status: 'pending' }]);
    setActual(null);
    setAviso(null);
  };

  const alEnviar = (e) => {
    e.preventDefault();
    if (actual) { setAviso('Agregá o descartá el video que estás titulando antes de seguir.'); return; }
    onNext({ videos });
  };

  const volver = () => {
    if ((actual || videos.length > 0) && !confirmarVolver) { setConfirmarVolver(true); return; }
    onBack();
  };

  return (
    <Paso
      titulo="Videos"
      nota={`Opcional · ${total} de ${MAX_VIDEOS}`}
      icono={Film}
      tono="violeta"
      alEnviar={alEnviar}
      volver={volver}
      siguiente={isSubmitting ? 'Subiendo videos…' : 'Siguiente: equipamiento'}
      enviando={isSubmitting}
    >
      {isSubmitting && videos.length > 0 ? <Aviso tono="azul" icono={UploadCloud}>Subiendo {videos.length} {videos.length === 1 ? 'video' : 'videos'}. Puede tardar unos minutos: no cierres la pantalla.</Aviso> : null}

      {actual ? (
        <div className="grid gap-4 rounded-[24px] bg-slate-50 p-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
          <video src={actual.preview} controls className="aspect-video w-full rounded-[18px] bg-black object-contain" />
          <div className="space-y-3">
            <p className="text-[12px] text-slate-500">{actual.fileName} · {peso(actual.fileSize)}</p>
            <Campo id="video-titulo" etiqueta="Título" placeholder="Recorrida por el interior" value={actual.titulo} className="bg-white" onChange={(e) => setActual((a) => ({ ...a, titulo: e.target.value }))} />
            <Area id="video-desc" etiqueta="Descripción (opcional)" rows={2} value={actual.descripcion} className="bg-white" onChange={(e) => setActual((a) => ({ ...a, descripcion: e.target.value }))} />
            <div className="flex gap-2">
              <Boton estilo="oscuro" icono={Plus} onClick={agregar}>Agregar video</Boton>
              <Boton estilo="fantasma" onClick={() => setActual(null)}>Descartar</Boton>
            </div>
          </div>
        </div>
      ) : puedeSumar ? (
        <button type="button" onClick={() => entrada.current?.click()}
          className="flex w-full flex-col items-center gap-2 rounded-[24px] border-2 border-dashed border-slate-200 bg-slate-50/60 px-6 py-10 text-center transition-colors hover:border-slate-300 hover:bg-slate-50">
          <span className="grid size-14 place-items-center rounded-full bg-white text-slate-500 shadow-sm ring-1 ring-slate-900/5"><UploadCloud size={24} aria-hidden="true" /></span>
          <span className="font-display text-base font-bold text-slate-900">Elegir un video</span>
          <span className="text-[11px] text-slate-400">MP4, MOV o WebM · hasta {MAX_MB} MB · después le ponés título</span>
        </button>
      ) : (
        <Aviso icono={Film}>Ya hay {MAX_VIDEOS} videos, el máximo. Borrá uno para subir otro.</Aviso>
      )}
      <input ref={entrada} type="file" accept="video/*" className="sr-only" onChange={elegir} />

      {total > 0 ? (
        <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
          {existingVideos.map((v) => (
            <li key={v.id} className="overflow-hidden rounded-[20px] bg-slate-50">
              <div className="relative aspect-video bg-slate-200">
                {v.urlThumbnail ? <img src={v.urlThumbnail} alt="" className="absolute inset-0 size-full object-cover" /> : <Film className="absolute inset-0 m-auto text-slate-400" size={28} aria-hidden="true" />}
                <span className="absolute left-2 top-2"><Chip tono="bien" className="bg-white/95">Guardado</Chip></span>
              </div>
              <div className="flex items-start gap-2 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-slate-900">{v.titulo || 'Video'}</p>
                  {v.descripcion ? <p className="line-clamp-2 text-[12px] text-slate-500">{v.descripcion}</p> : null}
                </div>
                {onDeleteExisting ? <button type="button" aria-label="Borrar video" onClick={() => onDeleteExisting(v.id)} className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 bento-tactil-44"><Trash2 size={15} aria-hidden="true" /></button> : null}
              </div>
            </li>
          ))}
          {videos.map((v) => (
            <li key={v.id} className={cn('overflow-hidden rounded-[20px] bg-slate-50', isSubmitting && 'animate-pulse')}>
              <div className="relative aspect-video bg-black">
                <video src={v.preview} className="absolute inset-0 size-full object-contain" muted />
                <span className="absolute left-2 top-2"><Chip tono="azul" className="bg-white/95">{isSubmitting ? 'Subiendo' : 'Por subir'}</Chip></span>
              </div>
              <div className="flex items-start gap-2 p-3">
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[14px] font-semibold text-slate-900">{v.titulo}</p>
                  <p className="text-[12px] text-slate-500">{peso(v.fileSize)}</p>
                </div>
                {!isSubmitting ? <button type="button" aria-label="Quitar video" onClick={() => setVideos((p) => p.filter((x) => x.id !== v.id))} className="grid size-9 shrink-0 place-items-center rounded-full bg-rose-50 text-rose-600 hover:bg-rose-100 bento-tactil-44"><X size={15} aria-hidden="true" /></button> : null}
              </div>
            </li>
          ))}
        </ul>
      ) : null}

      {aviso ? <Aviso tono="mal" icono={AlertTriangle}>{aviso}</Aviso> : null}
      {confirmarVolver ? <Aviso tono="mal" icono={AlertTriangle}>Hay videos sin subir: si volvés se pierden. Tocá “Volver” otra vez para confirmar.</Aviso> : null}
    </Paso>
  );
};

export default Step4Videos;
