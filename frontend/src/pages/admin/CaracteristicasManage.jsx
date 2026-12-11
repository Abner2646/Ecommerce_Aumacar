// /src/pages/admin/CaracteristicasManage.jsx
// Las características que se eligen para cada vehículo, agrupadas por tipo (estética bento de Manteca).

import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { ListChecks, Plus, Pencil, Trash2, AlertTriangle } from 'lucide-react';
import { useCaracteristicas, useDeleteCaracteristica } from '../../hooks/useCaracteristicas';
import CaracteristicaForm, { TIPOS, tipoDe } from '../../components/admin/CaracteristicaForm';
import {
  Escena, Grilla, Bloque, Cifra, Chip, Vacio, Boton, BotonIcono, Ventana, Aviso, Buscador, PildorasDeFiltro, TONOS, cn,
} from '../../components/bento';

const CaracteristicasManage = () => {
  const [formulario, setFormulario] = useState(null);
  const [aBorrar, setABorrar] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [tipo, setTipo] = useState('todos');
  const { data, isLoading } = useCaracteristicas();
  const borrar = useDeleteCaracteristica();
  const todas = data?.caracteristicas || [];

  const filtradas = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return todas.filter((c) => (tipo === 'todos' || c.tipo === tipo) && (!q || c.nombre.toLowerCase().includes(q)));
  }, [todas, busqueda, tipo]);

  const grupos = TIPOS.map((t) => ({ ...t, items: filtradas.filter((c) => c.tipo === t.valor).sort((a, b) => a.nombre.localeCompare(b.nombre)) }))
    .filter((g) => g.items.length > 0);

  const confirmarBorrado = async () => {
    try {
      await borrar.mutateAsync(aBorrar.id);
      setABorrar(null);
    } catch {
      toast.error('No se pudo eliminar');
    }
  };

  return (
    <Escena
      titulo="Características"
      subtitulo="El equipamiento que se elige para cada vehículo y se muestra en su ficha"
      icono={ListChecks}
      acciones={<Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ caracteristica: null })}>Nueva característica</Boton>}
    >
      <Grilla>
        <Cifra etiqueta="En total" valor={isLoading ? '—' : String(todas.length)} nota={`${todas.filter((c) => c.activa).length} activas`} icono={ListChecks} tono="bien" />
        <Cifra etiqueta="Seguridad" valor={isLoading ? '—' : String(todas.filter((c) => c.tipo === 'seguridad').length)} nota="frenos, airbags, asistencias" icono={ListChecks} tono="mal" />
        <Cifra etiqueta="Tecnología" valor={isLoading ? '—' : String(todas.filter((c) => c.tipo === 'tecnologia').length)} nota="pantallas y conectividad" icono={ListChecks} tono="azul" />
        <Cifra etiqueta="Confort e interior" valor={isLoading ? '—' : String(todas.filter((c) => c.tipo === 'confort' || c.tipo === 'interior').length)} nota="lo que se disfruta adentro" icono={ListChecks} tono="violeta" />

        <Bloque
          titulo="Buscar"
          icono={ListChecks}
          bajoElTitulo={(
            <div className="space-y-3">
              <Buscador etiqueta="Buscar característica" valor={busqueda} alCambiar={setBusqueda} />
              <div className="-mx-6 overflow-x-auto px-6 md:mx-0 md:px-0">
                <PildorasDeFiltro etiqueta="Tipo" valor={tipo} alCambiar={setTipo}
                  opciones={[{ valor: 'todos', texto: 'Todas', cuenta: todas.length }, ...TIPOS.map((t) => ({ valor: t.valor, texto: t.texto, cuenta: todas.filter((c) => c.tipo === t.valor).length }))]} />
              </div>
            </div>
          )}
        />

        {isLoading ? (
          [0, 1, 2].map((i) => <div key={i} className="h-64 animate-pulse rounded-[28px] bg-white md:col-span-3 xl:col-span-4" />)
        ) : grupos.length === 0 ? (
          <div className="md:col-span-6 xl:col-span-12">
            <Vacio icono={ListChecks} titulo={todas.length ? 'Nada con esa búsqueda' : 'Todavía no hay características'}
              texto={todas.length ? 'Probá con otra palabra o tipo.' : 'Creá la primera para elegirla en los vehículos.'} />
          </div>
        ) : grupos.map((g) => (
          <Bloque key={g.valor} ancho="tercio" lleno titulo={g.texto} nota={`${g.items.length} ${g.items.length === 1 ? 'característica' : 'características'}`}
            marca={<span className={cn('grid size-10 shrink-0 place-items-center rounded-full', TONOS[g.tono].suave, TONOS[g.tono].texto)}><ListChecks size={18} aria-hidden="true" /></span>}>
            <ul className="space-y-0.5 px-3 md:px-4">
              {g.items.map((c) => (
                <li key={c.id} className={cn('group flex items-center gap-3 rounded-[16px] px-2.5 py-2 transition-colors hover:bg-slate-50', !c.activa && 'opacity-55')}>
                  <span className={cn('grid size-9 shrink-0 place-items-center rounded-[12px] text-[14px]', TONOS[tipoDe(c.tipo).tono].suave, TONOS[tipoDe(c.tipo).tono].texto)}>
                    <i className={`fa-solid ${c.icono}`} aria-hidden="true" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-semibold leading-snug text-slate-900">{c.nombre}</span>
                    {!c.activa ? <Chip tono="apagado">Inactiva</Chip> : null}
                  </span>
                  <span className="flex shrink-0 gap-0.5 opacity-100 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
                    <BotonIcono icono={Pencil} etiqueta={`Editar ${c.nombre}`} onClick={() => setFormulario({ caracteristica: c })} />
                    <BotonIcono icono={Trash2} etiqueta={`Eliminar ${c.nombre}`} estilo="cancelar" onClick={() => setABorrar(c)} />
                  </span>
                </li>
              ))}
            </ul>
          </Bloque>
        ))}
      </Grilla>

      <Ventana abierta={!!formulario} cerrar={() => setFormulario(null)} icono={ListChecks} tono="bien"
        titulo={formulario?.caracteristica ? 'Editar característica' : 'Nueva característica'}>
        {formulario ? <CaracteristicaForm caracteristica={formulario.caracteristica} onSuccess={() => setFormulario(null)} onCancel={() => setFormulario(null)} /> : null}
      </Ventana>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo={`¿Eliminar “${aBorrar?.nombre || ''}”?`} icono={Trash2} tono="mal">
        <Aviso tono="mal" icono={AlertTriangle}>Se quita de todos los vehículos que la tengan. No se puede deshacer.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={borrar.isPending} cargando={borrar.isPending}>Sí, eliminar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default CaracteristicasManage;
