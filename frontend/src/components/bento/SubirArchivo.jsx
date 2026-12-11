import React, { useId, useRef } from 'react';
import { ImagePlus, Film, RefreshCw, X } from 'lucide-react';
import { cn } from './utils';

/**
 * Elegir una foto o un video, con su vista previa en un recuadro gris redondeado.
 * tipo: 'imagen' | 'video'. alElegir(file) recibe el archivo ya validado.
 */
export function SubirArchivo({ etiqueta, ayuda, tipo = 'imagen', vista, alElegir, alQuitar, maxMB = 5, error, proporcion = 'aspect-[16/9]', contener }) {
  const id = useId();
  const entrada = useRef(null);
  const [aviso, setAviso] = React.useState(null);
  const esVideo = tipo === 'video';
  const Icono = esVideo ? Film : ImagePlus;

  const alCambiar = (e) => {
    const archivo = e.target.files?.[0];
    e.target.value = '';
    if (!archivo) return;
    if (!archivo.type.startsWith(esVideo ? 'video/' : 'image/')) { setAviso(esVideo ? 'Elegí un archivo de video.' : 'Elegí una imagen.'); return; }
    if (archivo.size > maxMB * 1024 * 1024) { setAviso(`El archivo pesa más de ${maxMB} MB.`); return; }
    setAviso(null);
    alElegir(archivo);
  };

  return (
    <div className="space-y-1.5">
      {etiqueta ? <label htmlFor={id} className="block text-[13px] font-semibold text-slate-600">{etiqueta}</label> : null}
      <div className={cn('group relative overflow-hidden rounded-[20px] bg-slate-50 ring-1 ring-inset transition-colors', proporcion, error || aviso ? 'ring-rose-300' : 'ring-slate-900/[0.06] hover:ring-slate-300')}>
        {vista ? (
          esVideo
            ? <video src={vista} className="absolute inset-0 size-full object-cover" muted loop playsInline autoPlay />
            : <img src={vista} alt="" className={cn('absolute inset-0 size-full', contener ? 'object-contain p-4' : 'object-cover')} />
        ) : (
          <button type="button" onClick={() => entrada.current?.click()} className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-slate-400 transition-colors hover:text-slate-600">
            <span className="grid size-12 place-items-center rounded-full bg-white shadow-sm ring-1 ring-slate-900/5"><Icono size={20} aria-hidden="true" /></span>
            <span className="text-[13px] font-semibold">{esVideo ? 'Elegir video' : 'Elegir foto'}</span>
            <span className="text-[11px]">Hasta {maxMB} MB</span>
          </button>
        )}
        {vista ? (
          <div className="absolute right-2 top-2 flex gap-1.5">
            <button type="button" onClick={() => entrada.current?.click()} className="inline-flex h-9 items-center gap-1.5 rounded-full bg-white/90 px-3 text-[12px] font-semibold text-slate-800 shadow-sm backdrop-blur transition hover:bg-white bento-tactil-44">
              <RefreshCw size={14} aria-hidden="true" /> Cambiar
            </button>
            {alQuitar ? (
              <button type="button" onClick={alQuitar} aria-label="Quitar" className="grid size-9 place-items-center rounded-full bg-white/90 text-rose-600 shadow-sm backdrop-blur transition hover:bg-white bento-tactil-44">
                <X size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>
        ) : null}
        <input ref={entrada} id={id} type="file" accept={esVideo ? 'video/*' : 'image/*'} className="sr-only" onChange={alCambiar} />
      </div>
      {error || aviso ? <p className="text-[12px] font-semibold text-rose-600">{error || aviso}</p> : ayuda ? <p className="text-[12px] text-slate-400">{ayuda}</p> : null}
    </div>
  );
}
