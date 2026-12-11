import React from 'react';
import { cn } from './utils';
import { FLOTA, TONOS } from './tonos';

// En la tablet (6 columnas) un bloque de media fila que queda solo ocupa toda su fila.
const SOLO_EN_LA_TABLET = 'bloque-medio md:max-xl:[.bloque-lleno+&:not(:has(+.bloque-medio))]:col-span-6 md:max-xl:[&:first-child:has(+.bloque-lleno)]:col-span-6';

const ANCHOS = {
  completo: 'bloque-lleno md:col-span-6 xl:col-span-12',
  dosTercios: 'bloque-lleno md:col-span-6 xl:col-span-8',
  mitad: `${SOLO_EN_LA_TABLET} md:col-span-3 xl:col-span-6`,
  tercio: `${SOLO_EN_LA_TABLET} md:col-span-3 xl:col-span-4`,
  cuarto: `${SOLO_EN_LA_TABLET} md:col-span-3 xl:col-span-3`,
};

export const CLASES_DE_GRILLA = 'grid grid-cols-1 items-start gap-4 md:grid-cols-6 md:gap-5 xl:grid-cols-12';

/** La grilla bento: 12 columnas en la computadora, 6 en la tablet y una en el celular. */
export function Grilla({ children, className }) {
  return <div className={cn(CLASES_DE_GRILLA, className)}>{children}</div>;
}

/** El ícono del bloque, en un círculo suave de su color. */
export function IconoDeBloque({ icono: Icono, tono = 'apagado' }) {
  return (
    <span aria-hidden="true" className={cn('grid size-10 shrink-0 place-items-center rounded-full', TONOS[tono].suave, TONOS[tono].texto)}>
      <Icono size={18} strokeWidth={2.2} />
    </span>
  );
}

/** Un bloque bento: blanco, muy redondeado, flotando con una sombra grande y suave. */
export function Bloque({ id, ancho = 'completo', titulo, nota, icono, tono, marca, accion, lleno, bajoElTitulo, className, children }) {
  return (
    <section
      id={id}
      aria-label={titulo}
      className={cn('min-w-0 rounded-[28px] bg-white', FLOTA, ANCHOS[ancho], lleno ? 'pb-2' : 'p-6 md:p-7', className)}
    >
      {titulo ? (
        <header className={cn('mb-5 flex flex-wrap items-center justify-between gap-x-3 gap-y-4', lleno && 'px-6 pt-6 md:px-7')}>
          <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
            {marca ?? (icono ? <IconoDeBloque icono={icono} tono={tono} /> : null)}
            <div className="min-w-0">
              <h2 className="font-display text-lg font-bold tracking-tight text-slate-900">{titulo}</h2>
              {nota ? <p className="text-[13px] text-slate-500">{nota}</p> : null}
            </div>
          </div>
          {accion}
        </header>
      ) : null}
      {bajoElTitulo}
      {children}
    </section>
  );
}
