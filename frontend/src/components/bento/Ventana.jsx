import React, { useEffect, useId } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';
import { cn } from './utils';
import { IconoDeBloque } from './Grilla';

/** La ventana: sube desde abajo en el celular y aparece al centro en la computadora, sobre un velo claro. */
export function Ventana({ abierta, cerrar, titulo, nota, icono, tono, ancha, muyAncha, children }) {
  const idTitulo = useId();
  useEffect(() => {
    if (!abierta) return undefined;
    const alTeclear = (e) => { if (e.key === 'Escape') cerrar(); };
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', alTeclear);
    return () => { window.removeEventListener('keydown', alTeclear); document.body.style.overflow = antes; };
  }, [abierta, cerrar]);
  if (!abierta) return null;
  return createPortal(
    <div onClick={cerrar} className="bento bento-velo fixed inset-0 z-[3000] flex items-end justify-center bg-white/55 backdrop-blur-md sm:items-center sm:p-6" data-lenis-prevent>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={idTitulo}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'bento-ventana max-h-[92vh] w-full overflow-y-auto overscroll-contain rounded-t-[32px] bg-white p-6 shadow-[0_30px_80px_-20px_rgba(15,23,42,0.35)] ring-1 ring-slate-900/5 sm:rounded-[32px] sm:p-8',
          muyAncha ? 'sm:max-w-4xl' : ancha ? 'sm:max-w-2xl' : 'sm:max-w-md',
        )}
      >
        <div className="mb-6 flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-center gap-3">
            {icono ? <IconoDeBloque icono={icono} tono={tono} /> : null}
            <div className="min-w-0">
              <h2 id={idTitulo} className="font-display text-xl font-bold tracking-tight text-slate-900">{titulo}</h2>
              {nota ? <p className="text-[13px] text-slate-500">{nota}</p> : null}
            </div>
          </div>
          <button type="button" aria-label="Cerrar" onClick={cerrar} className="grid size-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition-colors hover:bg-slate-200 hover:text-slate-900 bento-tactil-44">
            <X size={18} aria-hidden="true" />
          </button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}
