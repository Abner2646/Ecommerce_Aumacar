// /src/pages/admin/MarcasManage.jsx
// Las marcas, con la estética bento de Manteca: una tarjeta por marca y el formulario en una Ventana.

import React, { useState } from 'react';
import toast from 'react-hot-toast';
import { Tag, Plus, Pencil, Trash2, ExternalLink, AlertTriangle, Film, Image as ImageIcon, Car } from 'lucide-react';
import { useMarcas, useDeleteMarca } from '../../hooks/useMarcas';
import { useVehiculos } from '../../hooks/useVehiculos';
import MarcaForm from '../../components/admin/MarcaForm';
import { Escena, Grilla, Bloque, Chip, Vacio, Boton, BotonIcono, Ventana, Aviso, FLOTA, cn } from '../../components/bento';

const MarcasManage = () => {
  const [formulario, setFormulario] = useState(null); // null | { marca }
  const [aBorrar, setABorrar] = useState(null);
  const { data, isLoading } = useMarcas();
  const { data: vehiculosData } = useVehiculos({ limit: 500 });
  const borrar = useDeleteMarca();

  const marcas = data?.marcas || [];
  const vehiculos = vehiculosData?.vehiculos || [];
  const cuantos = (m) => vehiculos.filter((v) => v.marcaId === m.id).length;

  const confirmarBorrado = async () => {
    try {
      await borrar.mutateAsync(aBorrar.id);
      setABorrar(null);
    } catch {
      toast.error('No se pudo eliminar la marca');
    }
  };

  return (
    <Escena
      titulo="Marcas"
      subtitulo="Cada marca tiene su página en la web, con su diseño, fotos y videos"
      icono={Tag}
      acciones={<Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ marca: null })}>Nueva marca</Boton>}
    >
      {isLoading ? (
        <Grilla>{[0, 1].map((i) => <div key={i} className="h-80 animate-pulse rounded-[28px] bg-white md:col-span-3 xl:col-span-6" />)}</Grilla>
      ) : marcas.length === 0 ? (
        <Vacio icono={Tag} titulo="Todavía no hay marcas" texto="Creá la primera para empezar a cargar vehículos."
          accion={<Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ marca: null })}>Nueva marca</Boton>} />
      ) : (
        <Grilla>
          {marcas.map((m) => {
            const roja = Number(m.plantilla) === 2;
            const n = cuantos(m);
            return (
              <article key={m.id} className={cn('flex min-w-0 flex-col overflow-hidden rounded-[28px] bg-white md:col-span-3 xl:col-span-6', FLOTA, !m.activa && 'opacity-70')}>
                <div className="relative aspect-[16/7] overflow-hidden bg-slate-100">
                  {m.fotoPresentacion ? <img src={m.fotoPresentacion} alt="" className="absolute inset-0 size-full object-cover" loading="lazy" />
                    : <div className={cn('absolute inset-0', roja ? 'bg-gradient-to-br from-[#B5000B] to-[#FF2D2D]' : 'bg-gradient-to-br from-[#0B3A8C] to-[#2F7BF0]')} />}
                  <span className="absolute inset-0 bg-gradient-to-t from-slate-950/60 to-transparent" aria-hidden="true" />
                  <span className="absolute left-4 top-4 flex gap-1.5">
                    {m.activa ? <Chip tono="bien" className="bg-white/90">En la web</Chip> : <Chip tono="apagado" className="bg-white/90">Oculta</Chip>}
                  </span>
                  <span className="absolute bottom-4 left-4 flex items-center gap-3">
                    {m.logo ? <img src={m.logo} alt="" className="size-14 rounded-[16px] bg-white object-contain p-1.5 shadow-lg" /> : null}
                    <span>
                      <span className="block font-display text-2xl font-bold tracking-tight text-white">{m.nombre}</span>
                      <span className="block text-[12px] font-medium text-white/75">/marca/{m.slug}</span>
                    </span>
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-6">
                  {m.descripcion ? <p className="text-[14px] text-slate-600">{m.descripcion}</p> : <p className="text-[14px] text-slate-400">Sin frase cargada</p>}
                  <div className="flex flex-wrap gap-1.5">
                    <Chip tono={roja ? 'mal' : 'azul'}>{roja ? 'Plantilla 2 · roja' : 'Plantilla 1 · azul'}</Chip>
                    <Chip tono="apagado" icono={Car}>{n} {n === 1 ? 'vehículo' : 'vehículos'}</Chip>
                    <Chip tono={m.videoPortada ? 'violeta' : 'apagado'} icono={Film}>{m.videoPortada ? 'Con video' : 'Sin video'}</Chip>
                    <Chip tono={m.fotoDelMedio ? 'violeta' : 'apagado'} icono={ImageIcon}>{m.fotoDelMedio ? 'Foto del medio' : 'Sin foto del medio'}</Chip>
                  </div>
                  <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
                    <Boton estilo="oscuro" tamano="chico" icono={Pencil} onClick={() => setFormulario({ marca: m })}>Editar</Boton>
                    <a href={`/marca/${m.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-9 items-center gap-2 rounded-full bg-white px-3.5 text-[13px] font-semibold text-slate-800 ring-1 ring-slate-200 transition-all hover:shadow-md hover:ring-slate-300 bento-tactil-44">
                      <ExternalLink size={15} aria-hidden="true" /> Ver página
                    </a>
                    <BotonIcono icono={Trash2} etiqueta="Eliminar marca" estilo="cancelar" className="ml-auto" onClick={() => setABorrar(m)} />
                  </div>
                </div>
              </article>
            );
          })}
          <Bloque ancho="completo" className="!p-5">
            <p className="text-[13px] text-slate-500">
              <b className="text-slate-700">Plantilla 1 (azul)</b> y <b className="text-slate-700">Plantilla 2 (roja)</b> son los dos diseños de página de marca.
              Los colores de la ficha de cada vehículo también salen de acá.
            </p>
          </Bloque>
        </Grilla>
      )}

      <Ventana abierta={!!formulario} cerrar={() => setFormulario(null)} ancha icono={Tag} tono="azul"
        titulo={formulario?.marca ? `Editar ${formulario.marca.nombre}` : 'Nueva marca'}
        nota={formulario?.marca ? 'Los cambios se ven en la web al guardar' : 'Después le cargás los vehículos'}>
        {formulario ? <MarcaForm marca={formulario.marca} onSuccess={() => setFormulario(null)} onCancel={() => setFormulario(null)} /> : null}
      </Ventana>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo={`¿Eliminar ${aBorrar?.nombre || 'la marca'}?`} icono={Trash2} tono="mal">
        <Aviso tono="mal" icono={AlertTriangle}>
          {aBorrar && cuantos(aBorrar) > 0
            ? `Tiene ${cuantos(aBorrar)} ${cuantos(aBorrar) === 1 ? 'vehículo cargado' : 'vehículos cargados'}. Se borra su página y no se puede deshacer.`
            : 'Se borra su página de la web. No se puede deshacer.'}
        </Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={borrar.isPending} cargando={borrar.isPending}>Sí, eliminar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default MarcasManage;
