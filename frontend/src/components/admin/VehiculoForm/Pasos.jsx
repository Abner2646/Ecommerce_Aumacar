// El indicador de pasos del alta/edición de un vehículo, en píldoras (estética bento de Manteca).
import React from 'react';
import { Check } from 'lucide-react';
import { FLOTA, cn } from '../../bento';

export function Pasos({ pasos, actual, alElegir, bloqueados = [] }) {
  return (
    <nav aria-label="Pasos" className={cn('rounded-[24px] bg-white p-2', FLOTA)}>
      <ol className="flex gap-1 overflow-x-auto">
        {pasos.map((p, i) => {
          const n = i + 1;
          const hecho = n < actual;
          const activo = n === actual;
          const puede = alElegir && !bloqueados.includes(n) && n !== actual;
          return (
            <li key={p.id} className="min-w-[8.5rem] flex-1 lg:min-w-0">
              <button
                type="button"
                disabled={!puede}
                onClick={() => puede && alElegir(n)}
                aria-current={activo ? 'step' : undefined}
                className={cn('flex w-full items-center gap-2.5 rounded-[18px] px-3 py-2.5 text-left transition-colors', activo ? 'bg-slate-900 text-white' : puede ? 'hover:bg-slate-50' : '', !activo && !puede && 'cursor-default')}
              >
                <span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-[12px] font-bold', activo ? 'bg-white/15 text-white' : hecho ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500')}>
                  {hecho ? <Check size={14} strokeWidth={3} aria-hidden="true" /> : n}
                </span>
                <span className="min-w-0">
                  <span className={cn('block truncate text-[13px] font-semibold', activo ? 'text-white' : 'text-slate-900')}>{p.label}</span>
                  <span className={cn('hidden truncate text-[11px] xl:block', activo ? 'text-white/60' : 'text-slate-400')}>{p.description}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
