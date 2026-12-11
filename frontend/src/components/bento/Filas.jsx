import React from 'react';
import { Link } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { cn } from './utils';
import { TONOS } from './tonos';

/** El bloquecito de la izquierda de una fila: dos renglones, un ícono o una foto. */
export function Ficha({ arriba, abajo, icono: Icono, tono = 'apagado', foto, color }) {
  if (foto) return <img src={foto} alt="" className="size-14 shrink-0 rounded-[16px] bg-slate-100 object-cover" loading="lazy" />;
  if (color) return <span className="size-14 shrink-0 rounded-[16px] ring-1 ring-inset ring-slate-900/10" style={{ backgroundColor: color }} aria-hidden="true" />;
  return (
    <span className={cn('grid size-14 shrink-0 place-items-center rounded-[16px] text-center', TONOS[tono].suave, TONOS[tono].texto)}>
      {Icono ? <Icono size={20} strokeWidth={2.2} aria-hidden="true" /> : (
        <span className="leading-tight">
          <span className="block font-display text-[15px] font-bold tabular-nums">{arriba}</span>
          {abajo ? <span className="block text-[10px] font-semibold opacity-75">{abajo}</span> : null}
        </span>
      )}
    </span>
  );
}

/** Una fila de lista: la ficha, qué es, sus chips y, a la derecha, el monto y las acciones. */
export function Fila({ to, onClick, ficha, titulo, detalle, chips, derecha, acciones, accionesAbajo, apagada, className }) {
  const enlace = to || onClick;
  return (
    <li className={cn('group relative flex flex-wrap items-center gap-x-4 gap-y-2 rounded-[20px] px-3 py-3 transition-colors hover:bg-slate-50 sm:flex-nowrap', apagada && 'opacity-60', className)}>
      {ficha}
      <div className="min-w-0 flex-1 basis-40 space-y-1">
        <p className="break-words text-[15px] font-semibold text-slate-900">
          {to ? <Link to={to} className="after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none">{titulo}</Link>
            : onClick ? <button type="button" onClick={onClick} className="text-left after:absolute after:inset-0 after:rounded-[20px] focus-visible:outline-none">{titulo}</button>
            : titulo}
        </p>
        {detalle ? <p className="break-words text-[13px] text-slate-500">{detalle}</p> : null}
        {chips ? <div className="flex flex-wrap gap-1.5 pt-0.5">{chips}</div> : null}
        {accionesAbajo ? <div className="relative z-10 flex flex-wrap items-center gap-2 pt-2">{accionesAbajo}</div> : null}
      </div>
      {derecha ? <div className="shrink-0 text-right">{derecha}</div> : null}
      {acciones ? <div className="relative z-10 flex shrink-0 flex-wrap items-center gap-1.5 max-sm:w-full max-sm:justify-end">{acciones}</div> : null}
      {enlace && !acciones ? <ChevronRight size={18} aria-hidden="true" className="shrink-0 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-slate-500" /> : null}
    </li>
  );
}

/** La lista de filas, adentro de un bloque. */
export function Filas({ etiqueta, children }) {
  return <ul aria-label={etiqueta} className="space-y-0.5 px-3 md:px-4">{children}</ul>;
}

/** El monto a la derecha de una fila, con una línea chica debajo. */
export function Monto({ valor, nota, tachado, tono }) {
  return (
    <>
      <span className={cn('block font-display text-[17px] font-bold tabular-nums', tachado ? 'text-slate-400 line-through' : tono ? TONOS[tono].texto : 'text-slate-900')}>{valor}</span>
      {nota ? <span className="block text-xs text-slate-500">{nota}</span> : null}
    </>
  );
}
