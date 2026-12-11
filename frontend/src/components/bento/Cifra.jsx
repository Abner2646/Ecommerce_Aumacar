import React from 'react';
import { cn } from './utils';
import { Bloque, IconoDeBloque } from './Grilla';
import { TONOS } from './tonos';

const SOLA_EN_SU_FILA = 'md:max-xl:[&:nth-child(odd_of_.cifra):not(:has(~_.cifra))]:col-span-6';

/** Un número protagonista en su bloque: la etiqueta, el número grande y una nota. */
export function Cifra({ etiqueta, valor, nota, icono, tono = 'apagado', ancho = 'cuarto', grande }) {
  return (
    <Bloque ancho={ancho} className={cn('cifra flex flex-col justify-between self-stretch max-md:px-5 max-md:py-4', SOLA_EN_SU_FILA)}>
      <div className="flex items-start justify-between gap-3">
        <p className="text-[13px] font-medium text-slate-500">{etiqueta}</p>
        {icono ? <IconoDeBloque icono={icono} tono={tono} /> : null}
      </div>
      <div className="mt-4 min-w-0 max-md:mt-1">
        <p className={cn('break-words font-display font-bold tabular-nums tracking-tight text-slate-900', grande ? 'text-[44px] leading-none max-md:text-[36px]' : 'text-[32px] leading-none max-md:text-[28px]')}>
          {valor}
        </p>
        {nota ? (
          <p className="mt-2 flex items-start gap-2 text-[13px] leading-snug text-slate-500">
            <span aria-hidden="true" className={cn('mt-[7px] size-1.5 shrink-0 rounded-full', TONOS[tono].punto)} />
            {nota}
          </p>
        ) : null}
      </div>
    </Bloque>
  );
}
