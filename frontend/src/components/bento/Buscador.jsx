import React from 'react';
import { Search } from 'lucide-react';
import { cn } from './utils';

/** Un buscador en píldora que filtra la lista mientras se escribe. */
export function Buscador({ etiqueta, valor, alCambiar, className }) {
  return (
    <div className={cn('relative min-w-[14rem] flex-1', className)}>
      <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
      <input
        type="search"
        aria-label={etiqueta}
        placeholder={`${etiqueta}...`}
        value={valor}
        onChange={(e) => alCambiar(e.target.value)}
        className="h-10 w-full rounded-full bg-white pl-10 pr-4 text-sm font-medium text-slate-900 ring-1 ring-slate-200 transition-all placeholder:text-slate-400 hover:ring-slate-300 focus:outline-none focus:ring-2 focus:ring-slate-900 bento-tactil-44"
      />
    </div>
  );
}

/** Píldoras para elegir un filtro: la elegida, oscura. opciones: [{ valor, texto }] */
export function PildorasDeFiltro({ etiqueta, opciones, valor, alCambiar }) {
  return (
    <div role="group" aria-label={etiqueta} className="flex flex-wrap items-center gap-2">
      {opciones.map((o) => {
        const elegida = o.valor === valor;
        return (
          <button
            key={o.valor}
            type="button"
            aria-pressed={elegida}
            onClick={() => alCambiar(o.valor)}
            className={cn('inline-flex h-10 items-center gap-2 rounded-full px-4 text-sm font-semibold ring-1 transition-all bento-tactil-44', elegida ? 'bg-slate-900 text-white ring-slate-900' : 'bg-white text-slate-700 ring-slate-200 hover:shadow-md hover:ring-slate-300')}
          >
            {o.texto}
            {o.cuenta !== undefined ? <span className={cn('rounded-full px-1.5 text-[11px]', elegida ? 'bg-white/20' : 'bg-slate-100 text-slate-500')}>{o.cuenta}</span> : null}
          </button>
        );
      })}
    </div>
  );
}
