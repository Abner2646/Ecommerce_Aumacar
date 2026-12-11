import React, { Fragment } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from './utils';

// Todo centrado en su columna y en letra chica.
const CENTRADA = 'flex min-w-0 flex-wrap items-center justify-center gap-1 text-center';

/**
 * Una tabla de columnas en la computadora y filas-tarjeta en el celular y la tablet.
 * columnas: [{ titulo, celda: (fila) => node, ancho?: '...' }]
 */
export function Tabla({ etiqueta, filas, clave, columnas, enlace, tarjeta, apagada }) {
  const navegar = useNavigate();
  const estilo = { gridTemplateColumns: [...columnas.map((c) => c.ancho ?? 'minmax(0,1fr)'), ...(enlace ? ['16px'] : [])].join(' ') };
  return (
    <>
      <ul aria-label={etiqueta} className="space-y-0.5 px-3 md:px-4 lg:hidden">
        {filas.map((f) => <Fragment key={clave(f)}>{tarjeta(f)}</Fragment>)}
      </ul>
      <div role="table" aria-label={etiqueta} className="hidden px-3 lg:block">
        <div role="row" style={estilo} className="sticky top-0 z-20 grid items-center gap-3 border-b border-slate-100 bg-white/95 px-3 pb-2.5 pt-2.5 text-[11px] font-medium text-slate-400 backdrop-blur-sm">
          {columnas.map((c) => <div key={c.titulo} role="columnheader" className={CENTRADA}>{c.titulo}</div>)}
        </div>
        <div role="rowgroup" className="space-y-0.5 pt-1.5">
          {filas.map((f) => {
            const href = enlace?.(f);
            return (
              <div
                key={clave(f)}
                role="row"
                style={estilo}
                onClick={href ? (e) => { if (!e.target.closest('button,a,input,label')) navegar(href); } : undefined}
                className={cn('group relative grid min-h-[50px] items-center gap-3 rounded-[16px] px-3 py-2 transition-colors hover:bg-slate-50', href && 'cursor-pointer', apagada?.(f) && 'opacity-60')}
              >
                {columnas.map((c, i) => (
                  <div key={c.titulo} role="cell" className={cn(CENTRADA, 'text-[13px]', i === 0 ? 'font-semibold text-slate-900' : 'text-slate-600')}>{c.celda(f)}</div>
                ))}
                {href ? <ChevronRight size={16} aria-hidden="true" className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" /> : null}
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
}
