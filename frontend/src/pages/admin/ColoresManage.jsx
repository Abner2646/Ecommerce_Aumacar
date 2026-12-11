// /src/pages/admin/ColoresManage.jsx
// La paleta de colores que se asignan a los vehículos (estética bento de Manteca).

import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Palette, Plus, Pencil, Trash2, AlertTriangle, Check } from 'lucide-react';
import { useColores, useCreateColor, useUpdateColor, useDeleteColor } from '../../hooks/useColores';
import {
  Escena, Grilla, Bloque, Cifra, Vacio, Boton, BotonIcono, Ventana, Aviso, Campo, Buscador, ErrorDeEnvio, FLOTA, cn,
} from '../../components/bento';

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i;

function FormularioColor({ color, alTerminar }) {
  const crear = useCreateColor();
  const actualizar = useUpdateColor();
  const [nombre, setNombre] = useState(color?.nombre || '');
  const [hex, setHex] = useState(color?.codigoHex || '#1554C0');
  const [error, setError] = useState(null);
  const guardando = crear.isPending || actualizar.isPending;

  const guardar = async (e) => {
    e.preventDefault();
    if (nombre.trim().length < 2) { setError('Poné un nombre de al menos 2 letras.'); return; }
    if (!HEX.test(hex)) { setError('El código tiene que ser como #1554C0.'); return; }
    setError(null);
    try {
      const data = { nombre: nombre.trim(), codigoHex: hex.toUpperCase() };
      if (color) await actualizar.mutateAsync({ id: color.id, data });
      else await crear.mutateAsync(data);
      alTerminar();
    } catch (err) {
      setError(err?.response?.data?.error || err?.response?.data?.message || 'No se pudo guardar el color.');
    }
  };

  return (
    <form onSubmit={guardar} className="space-y-5" noValidate>
      <div className="flex items-center gap-4 rounded-[20px] bg-slate-50 p-4">
        <span className="size-16 shrink-0 rounded-[18px] shadow-inner ring-1 ring-inset ring-slate-900/10" style={{ backgroundColor: HEX.test(hex) ? hex : '#fff' }} aria-hidden="true" />
        <div className="min-w-0">
          <p className="font-display text-lg font-bold text-slate-900">{nombre || 'Nombre del color'}</p>
          <p className="text-[13px] uppercase text-slate-500">{hex}</p>
        </div>
      </div>
      <Campo id="color-nombre" etiqueta="Nombre" placeholder="Azul Horizonte Perlado" value={nombre} onChange={(e) => setNombre(e.target.value)} />
      <div className="grid grid-cols-[4rem_minmax(0,1fr)] items-end gap-3">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-semibold text-slate-600">Color</span>
          <input type="color" value={HEX.test(hex) && hex.length === 7 ? hex : '#000000'} onChange={(e) => setHex(e.target.value.toUpperCase())}
            className="h-12 w-16 cursor-pointer rounded-[16px] border-0 bg-slate-50 p-1.5" aria-label="Elegir color" />
        </label>
        <Campo id="color-hex" etiqueta="Código" value={hex} onChange={(e) => setHex(e.target.value)} className="uppercase" />
      </div>
      <ErrorDeEnvio mensaje={error} />
      <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
        <Boton onClick={alTerminar}>Cancelar</Boton>
        <Boton type="submit" estilo="principal" icono={Check} disabled={guardando} cargando={guardando}>{color ? 'Guardar cambios' : 'Crear color'}</Boton>
      </div>
    </form>
  );
}

const ColoresManage = () => {
  const [formulario, setFormulario] = useState(null);
  const [aBorrar, setABorrar] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const { data, isLoading } = useColores();
  const borrar = useDeleteColor();
  const colores = data?.colores || [];
  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return colores.filter((c) => !q || c.nombre.toLowerCase().includes(q) || (c.codigoHex || '').toLowerCase().includes(q))
      .sort((a, b) => a.nombre.localeCompare(b.nombre));
  }, [colores, busqueda]);

  const confirmarBorrado = async () => {
    try {
      await borrar.mutateAsync(aBorrar.id);
      setABorrar(null);
    } catch {
      toast.error('No se pudo eliminar el color');
    }
  };

  return (
    <Escena
      titulo="Colores"
      subtitulo="Los colores que se pueden asignar a cada vehículo"
      icono={Palette}
      acciones={<Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ color: null })}>Nuevo color</Boton>}
    >
      <Grilla>
        <Cifra ancho="tercio" etiqueta="Colores cargados" valor={isLoading ? '—' : String(colores.length)} nota="para elegir en cada vehículo" icono={Palette} tono="violeta" />
        <Bloque ancho="dosTercios" titulo="Buscar" icono={Palette} className="self-stretch"
          bajoElTitulo={<Buscador etiqueta="Buscar por nombre o código" valor={busqueda} alCambiar={setBusqueda} />} />

        <div className="md:col-span-6 xl:col-span-12">
          {isLoading ? (
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">{Array.from({ length: 6 }, (_, i) => <div key={i} className="h-44 animate-pulse rounded-[24px] bg-white" />)}</div>
          ) : lista.length === 0 ? (
            <Vacio icono={Palette} titulo={colores.length ? 'Ningún color con esa búsqueda' : 'Todavía no hay colores'} texto={colores.length ? 'Probá con otro nombre.' : 'Creá el primero.'} />
          ) : (
            <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
              {lista.map((c) => (
                <li key={c.id} className={cn('group overflow-hidden rounded-[24px] bg-white', FLOTA)}>
                  <span className="relative block h-24" style={{ backgroundColor: c.codigoHex }}>
                    <span className="absolute inset-0 bg-gradient-to-b from-white/25 to-transparent" aria-hidden="true" />
                    <span className="absolute right-2 top-2 flex gap-1">
                      <BotonIcono icono={Pencil} etiqueta={`Editar ${c.nombre}`} estilo="ninguno" onClick={() => setFormulario({ color: c })} className="size-8 bg-white/90 text-slate-700 shadow-sm hover:bg-white" />
                      <BotonIcono icono={Trash2} etiqueta={`Eliminar ${c.nombre}`} estilo="ninguno" onClick={() => setABorrar(c)} className="size-8 bg-white/90 text-rose-600 shadow-sm hover:bg-white" />
                    </span>
                  </span>
                  <div className="p-3.5">
                    <p className="text-[14px] font-semibold leading-snug text-slate-900">{c.nombre}</p>
                    <p className="text-[12px] uppercase text-slate-400">{c.codigoHex}</p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Grilla>

      <Ventana abierta={!!formulario} cerrar={() => setFormulario(null)} icono={Palette} tono="violeta" titulo={formulario?.color ? 'Editar color' : 'Nuevo color'}>
        {formulario ? <FormularioColor color={formulario.color} alTerminar={() => setFormulario(null)} /> : null}
      </Ventana>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo={`¿Eliminar “${aBorrar?.nombre || ''}”?`} icono={Trash2} tono="mal">
        <Aviso tono="mal" icono={AlertTriangle}>Se quita de los vehículos que lo tengan asignado. No se puede deshacer.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={borrar.isPending} cargando={borrar.isPending}>Sí, eliminar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default ColoresManage;
