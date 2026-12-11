import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Inbox } from 'lucide-react';
import { cn } from './utils';
import { FLOTA, TONOS } from './tonos';

/** Un chip suave con su puntito: un estado, un tipo, un medio. */
export function Chip({ tono = 'apagado', icono: Icono, className, children }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold', TONOS[tono].suave, TONOS[tono].texto, className)}>
      {Icono ? <Icono size={11} strokeWidth={2.4} aria-hidden="true" /> : <span aria-hidden="true" className={cn('size-1.5 rounded-full', TONOS[tono].punto)} />}
      {children}
    </span>
  );
}

/** Cuando no hay nada: un ícono grande y suave, qué pasa y qué hacer. */
export function Vacio({ titulo, texto, icono: Icono = Inbox, accion, enTarjeta }) {
  return (
    <div className={cn('flex flex-col items-center gap-4 px-6 text-center', enTarjeta ? 'pb-12 pt-6' : cn('rounded-[28px] bg-white py-16', FLOTA))}>
      <span className="grid size-16 place-items-center rounded-full bg-slate-50 text-slate-400">
        <Icono size={28} aria-hidden="true" />
      </span>
      <div>
        <p className="font-display text-lg font-bold text-slate-900">{titulo}</p>
        {texto ? <p className="mt-1 text-sm text-slate-500">{texto}</p> : null}
      </div>
      {accion}
    </div>
  );
}

/** Un aviso en franja: rojo si pide algo, gris si informa, verde si salió bien. */
export function Aviso({ tono = 'apagado', icono: Icono, children }) {
  return (
    <div className={cn('flex items-start gap-3 rounded-[20px] px-5 py-4 text-sm', TONOS[tono].suave, TONOS[tono].texto)}>
      {Icono ? <Icono size={18} aria-hidden="true" className="mt-0.5 shrink-0" /> : null}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  );
}

/** El enlace para volver, arriba del título. */
export function Volver({ to, onClick, children }) {
  const clases = 'inline-flex items-center gap-1.5 text-sm font-semibold text-slate-500 transition-colors hover:text-slate-900';
  if (onClick) return <button type="button" onClick={onClick} className={clases}><ArrowLeft size={16} aria-hidden="true" /> {children}</button>;
  return <Link to={to} className={clases}><ArrowLeft size={16} aria-hidden="true" /> {children}</Link>;
}

/** Un dato con su título, para las columnas de detalle. */
export function Dato({ titulo, children }) {
  return (
    <div className="flex items-start justify-between gap-4 py-3.5">
      <dt className="text-[13px] text-slate-500">{titulo}</dt>
      <dd className="text-right text-sm font-semibold text-slate-900">{children}</dd>
    </div>
  );
}

export function Datos({ children }) {
  return <dl className="divide-y divide-slate-100">{children}</dl>;
}
