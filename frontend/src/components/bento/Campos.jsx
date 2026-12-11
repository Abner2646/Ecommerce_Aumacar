import React, { forwardRef } from 'react';
import { cn } from './utils';

/** La caja de un campo: gris clarita, muy redondeada, blanca con borde de tinta al escribir. */
export const CAJA = 'w-full rounded-[16px] bg-slate-50 px-4 text-[15px] font-medium text-slate-900 ring-1 ring-transparent transition-all placeholder:text-slate-400 hover:bg-slate-100 focus:bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 aria-[invalid=true]:bg-rose-50 aria-[invalid=true]:ring-rose-300 disabled:opacity-60';

/** La etiqueta y, debajo, el error si lo hay. Envuelve cualquier control. */
export function Rotulo({ etiqueta, htmlFor, error, ayuda, className, children }) {
  return (
    <div className={cn('space-y-1.5', className)}>
      {etiqueta ? <label htmlFor={htmlFor} className="block text-[13px] font-semibold text-slate-600">{etiqueta}</label> : null}
      {children}
      {error ? <p className="text-[12px] font-semibold text-rose-600">{error}</p> : ayuda ? <p className="text-[12px] text-slate-400">{ayuda}</p> : null}
    </div>
  );
}

/** Un campo de texto con su etiqueta arriba. Sirve con react-hook-form (ref) y suelto. */
export const Campo = forwardRef(function Campo({ etiqueta, id, error, ayuda, className, envoltorio, ...resto }, ref) {
  return (
    <Rotulo etiqueta={etiqueta} htmlFor={id} error={error} ayuda={ayuda} className={envoltorio}>
      <input ref={ref} id={id} aria-invalid={error ? 'true' : undefined} className={cn(CAJA, 'h-12', className)} {...resto} />
    </Rotulo>
  );
});

export const Area = forwardRef(function Area({ etiqueta, id, error, ayuda, className, envoltorio, ...resto }, ref) {
  return (
    <Rotulo etiqueta={etiqueta} htmlFor={id} error={error} ayuda={ayuda} className={envoltorio}>
      <textarea ref={ref} id={id} aria-invalid={error ? 'true' : undefined} className={cn(CAJA, 'min-h-[7rem] resize-y py-3 leading-relaxed', className)} {...resto} />
    </Rotulo>
  );
});

export const Selector = forwardRef(function Selector({ etiqueta, id, error, ayuda, className, envoltorio, children, ...resto }, ref) {
  return (
    <Rotulo etiqueta={etiqueta} htmlFor={id} error={error} ayuda={ayuda} className={envoltorio}>
      <select ref={ref} id={id} aria-invalid={error ? 'true' : undefined} className={cn(CAJA, 'bento-select h-12 cursor-pointer appearance-none pr-10', className)} {...resto}>
        {children}
      </select>
    </Rotulo>
  );
});

/** Un interruptor sí/no, en píldora. */
export const Interruptor = forwardRef(function Interruptor({ etiqueta, detalle, id, className, ...resto }, ref) {
  return (
    <label htmlFor={id} className={cn('flex cursor-pointer items-center justify-between gap-4 rounded-[20px] bg-slate-50 px-4 py-3 transition-colors hover:bg-slate-100', className)}>
      <span className="min-w-0">
        <span className="block text-sm font-semibold text-slate-900">{etiqueta}</span>
        {detalle ? <span className="block text-[12px] text-slate-500">{detalle}</span> : null}
      </span>
      <span className="relative inline-flex shrink-0">
        <input ref={ref} id={id} type="checkbox" className="peer sr-only" {...resto} />
        <span className="h-6 w-11 rounded-full bg-slate-300 transition-colors peer-checked:bg-slate-900 peer-focus-visible:ring-2 peer-focus-visible:ring-slate-900 peer-focus-visible:ring-offset-2" />
        <span className="absolute left-0.5 top-0.5 size-5 rounded-full bg-white shadow transition-transform peer-checked:translate-x-5" />
      </span>
    </label>
  );
});

/** El error del envío, en rojo suave. */
export function ErrorDeEnvio({ mensaje }) {
  if (!mensaje) return null;
  return <p role="alert" className="rounded-[16px] bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700">{mensaje}</p>;
}
