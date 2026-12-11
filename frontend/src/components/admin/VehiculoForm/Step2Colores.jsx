// /src/components/admin/VehiculoForm/Step2Colores.jsx
// Paso 2: en qué colores está el vehículo (estética bento de Manteca).

import React, { useState } from 'react';
import { Palette, Check } from 'lucide-react';
import { useColores } from '../../../hooks/useColores';
import { Aviso, Boton, Vacio, BotonEnlace, cn } from '../../bento';
import { Paso } from './Paso';

const Step2Colores = ({ data, onNext, onBack, existingColores = [], isSubmitting = false, showBack = true }) => {
  const { data: coloresData, isLoading } = useColores({ activo: true });
  const colores = coloresData?.colores || [];
  const [elegidos, setElegidos] = useState(data?.colorIds || existingColores.map((c) => c.colorId) || []);
  const todos = colores.length > 0 && elegidos.length === colores.length;
  const alternar = (id) => setElegidos((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  if (isLoading) return <div className="h-96 animate-pulse rounded-[28px] bg-white" aria-label="Cargando" />;

  return (
    <Paso
      titulo="Colores"
      nota={`En qué colores lo ofrecés · ${elegidos.length} ${elegidos.length === 1 ? 'elegido' : 'elegidos'}`}
      icono={Palette}
      tono="violeta"
      alEnviar={(e) => { e.preventDefault(); onNext({ colorIds: elegidos }); }}
      volver={showBack ? onBack : undefined}
      siguiente="Siguiente: fotos"
      enviando={isSubmitting}
      extraPie={colores.length ? <Boton estilo="fantasma" tamano="chico" onClick={() => setElegidos(todos ? [] : colores.map((c) => c.id))}>{todos ? 'Quitar todos' : 'Elegir todos'}</Boton> : null}
    >
      {colores.length === 0 ? (
        <Vacio enTarjeta icono={Palette} titulo="Todavía no hay colores" texto="Crealos primero en la sección Colores." accion={<BotonEnlace to="/admin/colores">Ir a Colores</BotonEnlace>} />
      ) : (
        <>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
            {colores.map((c) => {
              const si = elegidos.includes(c.id);
              return (
                <li key={c.id}>
                  <button type="button" onClick={() => alternar(c.id)} aria-pressed={si}
                    className={cn('relative w-full overflow-hidden rounded-[20px] text-left transition-all', si ? 'bg-white ring-2 ring-slate-900' : 'bg-slate-50 ring-1 ring-transparent hover:bg-slate-100')}>
                    <span className="block h-16" style={{ backgroundColor: c.codigoHex }} aria-hidden="true" />
                    <span className="block px-3 py-2.5">
                      <span className="block truncate text-[13px] font-semibold text-slate-900">{c.nombre}</span>
                      <span className="block text-[11px] uppercase text-slate-400">{c.codigoHex}</span>
                    </span>
                    {si ? <span className="absolute right-2 top-2 grid size-6 place-items-center rounded-full bg-slate-900 text-white shadow"><Check size={13} strokeWidth={3} aria-hidden="true" /></span> : null}
                  </button>
                </li>
              );
            })}
          </ul>
          <Aviso tono="azul" icono={Palette}>En el paso siguiente podés subir fotos de cada color: en la ficha, quien entra elige el color y ve esas fotos.</Aviso>
        </>
      )}
    </Paso>
  );
};

export default Step2Colores;
