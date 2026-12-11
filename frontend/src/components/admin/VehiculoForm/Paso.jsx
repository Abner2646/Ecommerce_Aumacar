// El envoltorio de cada paso del alta/edición de un vehículo: un bloque bento con su pie fijo.
import React from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { Boton, FLOTA, IconoDeBloque, cn } from '../../bento';

export function Paso({ titulo, nota, icono, tono = 'apagado', alEnviar, children, volver, cancelar, siguiente = 'Siguiente', final, enviando, deshabilitado, extraPie }) {
  return (
    <form onSubmit={alEnviar} noValidate className={cn('rounded-[28px] bg-white', FLOTA)}>
      <header className="flex items-center gap-3 px-6 pt-6 md:px-8 md:pt-7">
        {icono ? <IconoDeBloque icono={icono} tono={tono} /> : null}
        <div className="min-w-0">
          <h2 className="font-display text-xl font-bold tracking-tight text-slate-900">{titulo}</h2>
          {nota ? <p className="text-[13px] text-slate-500">{nota}</p> : null}
        </div>
      </header>
      <div className="space-y-6 px-6 py-6 md:px-8">{children}</div>
      <footer className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-b-[28px] border-t border-slate-100 bg-white/95 px-6 py-4 backdrop-blur md:px-8">
        <div className="flex gap-2">
          {volver ? <Boton icono={ArrowLeft} onClick={volver}>Volver</Boton> : null}
          {cancelar ? <Boton estilo="fantasma" onClick={cancelar}>Cancelar</Boton> : null}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {extraPie}
          <Boton type="submit" estilo={final ? 'principal' : 'oscuro'} icono={final ? Check : undefined} disabled={enviando || deshabilitado} cargando={enviando}>
            {siguiente}
            {!final && !enviando ? <ArrowRight size={17} aria-hidden="true" /> : null}
          </Boton>
        </div>
      </footer>
    </form>
  );
}

/** Un subtítulo dentro del paso, con su rayita. */
export function Seccion({ titulo, nota, children, className }) {
  return (
    <section className={cn('space-y-4', className)}>
      <div className="flex items-baseline gap-3">
        <h3 className="font-display text-[15px] font-bold tracking-tight text-slate-900">{titulo}</h3>
        {nota ? <p className="text-[12px] text-slate-400">{nota}</p> : null}
        <span className="h-px flex-1 bg-slate-100" aria-hidden="true" />
      </div>
      {children}
    </section>
  );
}
