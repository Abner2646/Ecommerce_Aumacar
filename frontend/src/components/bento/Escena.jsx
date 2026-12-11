import React from 'react';

/** Una pantalla: su encabezado con el ícono en el cuadrado oscuro y el contenido entrando suave. */
export function Escena({ titulo, subtitulo, icono: Icono, acciones, arriba, children }) {
  return (
    <div className="space-y-7">
      <header className="space-y-4">
        {arriba}
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex min-w-0 items-center gap-4 lg:flex-1">
            <span className="grid size-14 shrink-0 place-items-center rounded-[20px] bg-gradient-to-br from-slate-800 to-slate-950 text-white shadow-[0_12px_24px_-10px_rgba(15,23,42,0.6)]">
              <Icono size={24} strokeWidth={2} aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <h1 className="font-display text-3xl font-bold tracking-tight text-slate-900 first-letter:uppercase md:text-[34px]">{titulo}</h1>
              {subtitulo ? <p className="mt-0.5 text-[15px] text-slate-500">{subtitulo}</p> : null}
            </div>
          </div>
          {acciones ? <div className="flex flex-wrap items-center gap-2.5 lg:justify-end">{acciones}</div> : null}
        </div>
      </header>
      <div className="entrada-suave space-y-5">{children}</div>
    </div>
  );
}
