// /src/components/admin/VehiculoForm/Step5Final.jsx
// Paso 5: el equipamiento y el diseño de la ficha (estética bento de Manteca).

import React, { useMemo, useState } from 'react';
import { ListChecks, LayoutTemplate, Check } from 'lucide-react';
import { useCaracteristicas } from '../../../hooks/useCaracteristicas';
import { PildorasDeFiltro, Vacio, BotonEnlace, Boton, TONOS, cn } from '../../bento';
import { TIPOS, tipoDe } from '../CaracteristicaForm';
import { Paso, Seccion } from './Paso';

/** Las dos fichas de vehículo. Los colores y la letra salen de la marca (azul Subaru / rojo Suzuki). */
export const FICHAS = [
  { valor: 1, titulo: 'Ficha 1 · Showroom', detalle: 'Galería grande al costado del precio, colores y botón de compra siempre a mano.' },
  { valor: 2, titulo: 'Ficha 2 · Cinematográfica', detalle: 'Portada a pantalla completa, configurador de color y ficha técnica en bloque oscuro.' },
];

/** Dibujito de cada ficha, para elegir sin adivinar. */
function Boceto({ valor }) {
  if (valor === 1) {
    return (
      <span className="grid aspect-[16/10] w-full grid-cols-[1.5fr_1fr] gap-1.5 rounded-[14px] bg-white p-2 ring-1 ring-slate-900/5" aria-hidden="true">
        <span className="rounded-[8px] bg-slate-300" />
        <span className="flex flex-col gap-1 py-1">
          <span className="h-2 w-3/4 rounded-full bg-slate-700" />
          <span className="h-1.5 w-1/2 rounded-full bg-slate-300" />
          <span className="mt-auto h-2 w-2/3 rounded-full bg-slate-500" />
          <span className="h-3 w-full rounded-full bg-slate-800" />
        </span>
      </span>
    );
  }
  return (
    <span className="relative flex aspect-[16/10] w-full flex-col justify-end overflow-hidden rounded-[14px] bg-slate-800 p-2 ring-1 ring-slate-900/5" aria-hidden="true">
      <span className="absolute inset-0 bg-gradient-to-t from-slate-950 to-slate-600" />
      <span className="relative h-4 w-2/3 rounded-[4px] bg-white/90" />
      <span className="relative mt-1.5 flex gap-1"><span className="h-2.5 w-10 rounded-full bg-white/60" /><span className="h-2.5 w-8 rounded-full bg-white/25" /></span>
    </span>
  );
}

const Step5Final = ({ data, onSubmit, onBack, existingCaracteristicas = [], currentPlantilla = 1, isSubmitting = false, submitLabel }) => {
  const { data: caracData, isLoading } = useCaracteristicas({ activa: true });
  const caracteristicas = caracData?.caracteristicas || [];
  const [elegidas, setElegidas] = useState(data?.caracteristicasIds || existingCaracteristicas.map((c) => c.id) || []);
  const [plantilla, setPlantilla] = useState(Number(data?.plantilla || currentPlantilla) === 2 ? 2 : 1);
  const [tipo, setTipo] = useState('todos');

  const porTipo = useMemo(() => TIPOS.map((t) => ({ ...t, items: caracteristicas.filter((c) => c.tipo === t.valor) })).filter((g) => g.items.length), [caracteristicas]);
  const alternar = (id) => setElegidas((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));
  const alternarGrupo = (items) => {
    const ids = items.map((c) => c.id);
    const todas = ids.every((id) => elegidas.includes(id));
    setElegidas((p) => (todas ? p.filter((id) => !ids.includes(id)) : [...new Set([...p, ...ids])]));
  };

  if (isLoading) return <div className="h-96 animate-pulse rounded-[28px] bg-white" aria-label="Cargando" />;

  return (
    <Paso
      titulo="Equipamiento y diseño"
      nota={`${elegidas.length} características elegidas · ficha ${plantilla}`}
      icono={ListChecks}
      tono="bien"
      alEnviar={(e) => { e.preventDefault(); onSubmit({ caracteristicasIds: elegidas, plantilla }); }}
      volver={isSubmitting ? undefined : onBack}
      siguiente={isSubmitting ? 'Guardando…' : submitLabel || 'Guardar vehículo'}
      final
      enviando={isSubmitting}
    >
      <Seccion titulo="Diseño de la ficha" nota="Los colores y la letra salen de la marca">
        <div className="grid gap-3 sm:grid-cols-2">
          {FICHAS.map((f) => {
            const si = plantilla === f.valor;
            return (
              <button key={f.valor} type="button" onClick={() => setPlantilla(f.valor)} aria-pressed={si}
                className={cn('relative flex gap-4 rounded-[22px] p-3.5 text-left transition-all', si ? 'bg-white ring-2 ring-slate-900' : 'bg-slate-50 ring-1 ring-transparent hover:bg-slate-100')}>
                <span className="w-28 shrink-0 sm:w-32"><Boceto valor={f.valor} /></span>
                <span className="min-w-0 py-1">
                  <span className="flex items-center gap-1.5 text-sm font-semibold text-slate-900"><LayoutTemplate size={15} aria-hidden="true" />{f.titulo}</span>
                  <span className="mt-1 block text-[12px] leading-snug text-slate-500">{f.detalle}</span>
                </span>
                {si ? <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-slate-900 text-white"><Check size={12} strokeWidth={3} aria-hidden="true" /></span> : null}
              </button>
            );
          })}
        </div>
      </Seccion>

      <Seccion titulo="Equipamiento" nota={`${elegidas.length} de ${caracteristicas.length}`}>
        {caracteristicas.length === 0 ? (
          <Vacio enTarjeta icono={ListChecks} titulo="No hay características" texto="Crealas en la sección Características." accion={<BotonEnlace to="/admin/caracteristicas">Ir a Características</BotonEnlace>} />
        ) : (
          <>
            <div className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
              <PildorasDeFiltro etiqueta="Tipo" valor={tipo} alCambiar={setTipo}
                opciones={[{ valor: 'todos', texto: 'Todas' }, ...porTipo.map((g) => ({ valor: g.valor, texto: g.texto, cuenta: g.items.filter((c) => elegidas.includes(c.id)).length }))]} />
            </div>
            <div className="space-y-5">
              {porTipo.filter((g) => tipo === 'todos' || g.valor === tipo).map((g) => {
                const todas = g.items.every((c) => elegidas.includes(c.id));
                return (
                  <div key={g.valor} className="space-y-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="flex items-center gap-2 text-[13px] font-bold text-slate-700"><span className={cn('size-2 rounded-full', TONOS[g.tono].punto)} aria-hidden="true" />{g.texto}</p>
                      <Boton tamano="chico" estilo="fantasma" onClick={() => alternarGrupo(g.items)}>{todas ? 'Quitar todas' : 'Elegir todas'}</Boton>
                    </div>
                    <ul className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {g.items.map((c) => {
                        const si = elegidas.includes(c.id);
                        return (
                          <li key={c.id}>
                            <button type="button" onClick={() => alternar(c.id)} aria-pressed={si}
                              className={cn('flex w-full items-center gap-3 rounded-[16px] px-3 py-2.5 text-left transition-all', si ? 'bg-white ring-2 ring-slate-900' : 'bg-slate-50 ring-1 ring-transparent hover:bg-slate-100')}>
                              <span className={cn('grid size-8 shrink-0 place-items-center rounded-[10px] text-[13px]', TONOS[tipoDe(c.tipo).tono].suave, TONOS[tipoDe(c.tipo).tono].texto)}><i className={`fa-solid ${c.icono}`} aria-hidden="true" /></span>
                              <span className="min-w-0 flex-1 text-[13px] font-semibold text-slate-800">{c.nombre}</span>
                              <span className={cn('grid size-5 shrink-0 place-items-center rounded-full transition-colors', si ? 'bg-slate-900 text-white' : 'bg-white ring-1 ring-slate-300')}>{si ? <Check size={12} strokeWidth={3} aria-hidden="true" /> : null}</span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Seccion>
    </Paso>
  );
};

export default Step5Final;
