import React from 'react';
import { Link } from 'react-router-dom';
import { cn } from './utils';

const BASE = 'inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full font-semibold transition-all duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-45';

const ESTILOS = {
  // Lo que guarda o confirma algo que está bien.
  principal: 'bg-emerald-600 text-white shadow-[0_10px_24px_-10px_rgba(5,150,105,0.7)] hover:bg-emerald-500',
  // La acción principal que no es guardar.
  oscuro: 'bg-slate-900 text-white shadow-[0_10px_24px_-12px_rgba(15,23,42,0.7)] hover:bg-slate-800',
  suave: 'bg-white text-slate-800 ring-1 ring-slate-200 hover:shadow-md hover:ring-slate-300',
  // Eliminar, cancelar: en rojo.
  peligro: 'bg-rose-600 text-white shadow-[0_10px_24px_-12px_rgba(225,29,72,0.7)] hover:bg-rose-500',
  cancelar: 'bg-rose-50 text-rose-700 hover:bg-rose-100',
  fantasma: 'text-slate-600 hover:bg-slate-100',
  // Algo marcado (una estrella prendida).
  marcado: 'bg-orange-50 text-orange-500 hover:bg-orange-100',
};

// Con el dedo, 44 px: se toca sin errarle.
const TAMANOS = {
  chico: 'h-9 px-3.5 text-[13px] bento-tactil-44',
  normal: 'h-11 px-5 text-sm',
  grande: 'h-14 px-7 text-base',
};

const clases = (estilo, tamano, ancho, extra) => cn(BASE, ESTILOS[estilo], TAMANOS[tamano], ancho && 'w-full', extra);

/** Un botón en píldora con su ícono. */
export function Boton({ estilo = 'suave', tamano = 'normal', icono: Icono, ancho, children, className, type = 'button', cargando, ...resto }) {
  return (
    <button type={type} className={clases(estilo, tamano, ancho, className)} {...resto}>
      {cargando ? (
        <span aria-hidden="true" className="size-4 animate-spin rounded-full border-2 border-current border-r-transparent" />
      ) : Icono ? <Icono size={tamano === 'chico' ? 15 : 17} strokeWidth={2.2} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

/** Lo mismo, pero lleva a otra pantalla. */
export function BotonEnlace({ estilo = 'suave', tamano = 'normal', icono: Icono, ancho, children, to, className, ...resto }) {
  return (
    <Link to={to} className={clases(estilo, tamano, ancho, className)} {...resto}>
      {Icono ? <Icono size={tamano === 'chico' ? 15 : 17} strokeWidth={2.2} aria-hidden="true" /> : null}
      {children}
    </Link>
  );
}

/** Un botón redondo solo con ícono (editar, borrar en una fila). */
export function BotonIcono({ icono: Icono, etiqueta, estilo = 'fantasma', className, ...resto }) {
  return (
    <button type="button" aria-label={etiqueta} title={etiqueta} className={cn(BASE, ESTILOS[estilo], 'size-9 bento-tactil-44', className)} {...resto}>
      <Icono size={16} strokeWidth={2.2} aria-hidden="true" />
    </button>
  );
}
