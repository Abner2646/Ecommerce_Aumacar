// src/pages/admin/ClientesManage.jsx
// Fotos de clientes por región: la home elige cuál mostrar según la ciudad de quien entra.

import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import { Users, Plus, Pencil, Trash2, AlertTriangle, MapPin, GalleryHorizontal as Images } from 'lucide-react';
import { useFotosClientesRegion, useDeleteFotoClienteRegion } from '../../hooks/useFotosClientesRegion';
import FotoClienteRegionForm from '../../components/admin/FotoClienteRegionForm';
import {
  Escena, Grilla, Bloque, Cifra, Chip, Vacio, Boton, BotonIcono, Ventana, Aviso, Buscador, PildorasDeFiltro, FLOTA, cn,
} from '../../components/bento';

const ClientesManage = () => {
  const [formulario, setFormulario] = useState(null);
  const [aBorrar, setABorrar] = useState(null);
  const [busqueda, setBusqueda] = useState('');
  const [estado, setEstado] = useState('todas');
  const { data, isLoading } = useFotosClientesRegion();
  const borrar = useDeleteFotoClienteRegion();
  const fotos = data?.fotos || [];
  const ciudades = [...new Set(fotos.map((f) => f.ciudad).filter(Boolean))];

  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    return fotos
      .filter((f) => (estado === 'todas' || (estado === 'activas' ? f.activo : !f.activo)))
      .filter((f) => !q || [f.ciudad, f.provincia, f.textoDescriptivo, f.titulo].filter(Boolean).join(' ').toLowerCase().includes(q))
      .sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0));
  }, [fotos, busqueda, estado]);

  const confirmarBorrado = async () => {
    try {
      await borrar.mutateAsync(aBorrar.id);
      setABorrar(null);
    } catch {
      toast.error('No se pudo eliminar la foto');
    }
  };

  return (
    <Escena
      titulo="Clientes"
      subtitulo="Fotos de clientes por ciudad: la home muestra la más cercana a quien entra"
      icono={Users}
      acciones={<Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ foto: null })}>Nueva foto</Boton>}
    >
      <Grilla>
        <Cifra ancho="tercio" etiqueta="Fotos cargadas" valor={isLoading ? '—' : String(fotos.length)} nota={`${fotos.filter((f) => f.activo).length} se muestran`} icono={Images} tono="bien" />
        <Cifra ancho="tercio" etiqueta="Ciudades" valor={isLoading ? '—' : String(ciudades.length)} nota={ciudades.slice(0, 3).join(', ') || 'todavía ninguna'} icono={MapPin} tono="azul" />
        <Bloque ancho="tercio" titulo="Buscar" icono={Users} className="self-stretch"
          bajoElTitulo={(
            <div className="space-y-3">
              <Buscador etiqueta="Ciudad o texto" valor={busqueda} alCambiar={setBusqueda} />
              <PildorasDeFiltro etiqueta="Estado" valor={estado} alCambiar={setEstado}
                opciones={[{ valor: 'todas', texto: 'Todas' }, { valor: 'activas', texto: 'Visibles' }, { valor: 'ocultas', texto: 'Ocultas' }]} />
            </div>
          )} />

        <div className="md:col-span-6 xl:col-span-12">
          {isLoading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="aspect-[4/3] animate-pulse rounded-[28px] bg-white" />)}</div>
          ) : lista.length === 0 ? (
            <Vacio icono={Images} titulo={fotos.length ? 'Ninguna foto con esos filtros' : 'Todavía no hay fotos de clientes'}
              texto={fotos.length ? 'Probá con otra ciudad.' : 'Subí la primera: la home la muestra a quien entra desde esa zona.'}
              accion={fotos.length ? null : <Boton estilo="oscuro" icono={Plus} onClick={() => setFormulario({ foto: null })}>Nueva foto</Boton>} />
          ) : (
            <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {lista.map((f) => (
                <li key={f.id} className={cn('overflow-hidden rounded-[28px] bg-white', FLOTA, !f.activo && 'opacity-70')}>
                  <div className="relative aspect-[4/3] bg-slate-100">
                    {f.urlImagen ? <img src={f.urlImagen} alt={f.textoDescriptivo || f.ciudad} className="absolute inset-0 size-full object-cover" loading="lazy" /> : null}
                    <span className="absolute left-3 top-3">{f.activo ? <Chip tono="bien" className="bg-white/90">Visible</Chip> : <Chip tono="apagado" className="bg-white/90">Oculta</Chip>}</span>
                    <span className="absolute right-3 top-3 rounded-full bg-white/90 px-2 py-0.5 text-[11px] font-semibold text-slate-600">#{f.orden ?? 0}</span>
                  </div>
                  <div className="space-y-3 p-5">
                    <div>
                      <p className="flex items-center gap-1.5 font-display text-lg font-bold tracking-tight text-slate-900"><MapPin size={16} className="text-slate-400" aria-hidden="true" />{f.ciudad}</p>
                      <p className="text-[13px] text-slate-500">{[f.provincia, f.pais].filter(Boolean).join(', ')}{f.radioKm ? ` · ${f.radioKm} km a la redonda` : ''}</p>
                    </div>
                    {f.textoDescriptivo ? <p className="line-clamp-2 text-[13px] text-slate-600">{f.textoDescriptivo}</p> : null}
                    <div className="flex items-center gap-2">
                      <Boton tamano="chico" icono={Pencil} onClick={() => setFormulario({ foto: f })}>Editar</Boton>
                      <BotonIcono icono={Trash2} etiqueta="Eliminar foto" estilo="cancelar" className="ml-auto" onClick={() => setABorrar(f)} />
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Grilla>

      <Ventana abierta={!!formulario} cerrar={() => setFormulario(null)} ancha icono={Images} tono="bien"
        titulo={formulario?.foto ? `Editar foto de ${formulario.foto.ciudad}` : 'Nueva foto de clientes'}>
        {formulario ? <FotoClienteRegionForm foto={formulario.foto} onSuccess={() => setFormulario(null)} onCancel={() => setFormulario(null)} /> : null}
      </Ventana>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo="¿Eliminar esta foto?" nota={aBorrar?.ciudad} icono={Trash2} tono="mal">
        <Aviso tono="mal" icono={AlertTriangle}>Deja de mostrarse en la home. No se puede deshacer.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={borrar.isPending} cargando={borrar.isPending}>Sí, eliminar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default ClientesManage;
