// /src/pages/admin/VehiculosManage.jsx
// Lista de vehículos con la estética bento de Manteca: cifras, filtros en píldoras y la tabla.

import React, { useMemo, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Car, Plus, Pencil, Copy, Trash2, ExternalLink, Star, CheckCircle2, PackageX, AlertTriangle, SlidersHorizontal,
} from 'lucide-react';
import { useVehiculos, useDeleteVehiculo, useCreateVehiculo, useUpdateVehiculo } from '../../hooks/useVehiculos';
import { useMarcas } from '../../hooks/useMarcas';
import {
  Escena, Grilla, Bloque, Cifra, Chip, Vacio, Boton, BotonEnlace, BotonIcono, Tabla, Fila, Ficha, Monto,
  Buscador, PildorasDeFiltro, Ventana, Aviso, Selector,
} from '../../components/bento';
import { fotoDe, nombreDe, precio, etiqueta } from './comun';

const ORDENES = [
  { valor: 'recientes', texto: 'Más recientes' },
  { valor: 'precio-asc', texto: 'Menor precio' },
  { valor: 'precio-desc', texto: 'Mayor precio' },
  { valor: 'modelo', texto: 'Modelo (A-Z)' },
];

const ordenar = (lista, orden) => {
  const copia = [...lista];
  if (orden === 'precio-asc') return copia.sort((a, b) => Number(a.precio) - Number(b.precio));
  if (orden === 'precio-desc') return copia.sort((a, b) => Number(b.precio) - Number(a.precio));
  if (orden === 'modelo') return copia.sort((a, b) => `${a.modelo} ${a.version}`.localeCompare(`${b.modelo} ${b.version}`));
  return copia.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
};

const VehiculosManage = () => {
  const [busqueda, setBusqueda] = useState('');
  const [marcaId, setMarcaId] = useState('todas');
  const [estado, setEstado] = useState('todos');
  const [orden, setOrden] = useState('recientes');
  const [aBorrar, setABorrar] = useState(null);
  const [aDuplicar, setADuplicar] = useState(null);

  const { data: marcasData } = useMarcas();
  const { data: vehiculosData, isLoading } = useVehiculos({ limit: 500 });
  const borrar = useDeleteVehiculo();
  const crear = useCreateVehiculo();
  const actualizar = useUpdateVehiculo();

  const marcas = marcasData?.marcas || [];
  const vehiculos = vehiculosData?.vehiculos || [];

  const lista = useMemo(() => {
    const q = busqueda.trim().toLowerCase();
    const filtrada = vehiculos.filter((v) => {
      if (marcaId !== 'todas' && String(v.marcaId) !== marcaId) return false;
      if (estado === 'disponibles' && !v.disponible) return false;
      if (estado === 'ocultos' && v.disponible) return false;
      if (estado === 'destacados' && !v.destacado) return false;
      if (estado === 'sinStock' && Number(v.stock) !== 0) return false;
      if (!q) return true;
      return [v.modelo, v.version, v.marca?.nombre, v.año, v.categoria].filter(Boolean).join(' ').toLowerCase().includes(q);
    });
    return ordenar(filtrada, orden);
  }, [vehiculos, busqueda, marcaId, estado, orden]);

  const disponibles = vehiculos.filter((v) => v.disponible).length;
  const destacados = vehiculos.filter((v) => v.destacado).length;
  const sinStock = vehiculos.filter((v) => Number(v.stock) === 0).length;

  const alternarDestacado = async (v) => {
    try {
      await actualizar.mutateAsync({ id: v.id, data: { destacado: !v.destacado } });
    } catch {
      toast.error('No se pudo cambiar el destacado');
    }
  };

  const confirmarBorrado = async () => {
    if (!aBorrar) return;
    try {
      await borrar.mutateAsync(aBorrar.id);
      setABorrar(null);
    } catch {
      toast.error('No se pudo eliminar el vehículo');
    }
  };

  const confirmarDuplicado = async () => {
    const v = aDuplicar;
    if (!v) return;
    try {
      await crear.mutateAsync({
        marcaId: v.marcaId, modelo: v.modelo, version: `${v.version} (copia)`, año: v.año, precio: v.precio,
        categoria: v.categoria, stock: 0, disponible: false, destacado: false, motor: v.motor, combustible: v.combustible,
        transmision: v.transmision, traccion: v.traccion, puertas: v.puertas, pasajeros: v.pasajeros,
        cilindrada: v.cilindrada || '', potencia: v.potencia || '', torque: v.torque || '',
        slug: `${v.slug}-copia-${Date.now()}`, metaTitle: v.metaTitle || '', metaDescription: v.metaDescription || '',
      });
      toast.success('Vehículo duplicado. Queda oculto hasta que le cargues fotos.');
      setADuplicar(null);
    } catch {
      toast.error('No se pudo duplicar el vehículo');
    }
  };

  const acciones = (v) => (
    <>
      <BotonIcono icono={Star} etiqueta={v.destacado ? 'Quitar de más vendidos' : 'Marcar como más vendido'} onClick={() => alternarDestacado(v)}
        estilo={v.destacado ? 'marcado' : 'fantasma'} aria-pressed={!!v.destacado} />
      <a href={`/vehiculo/${v.slug}`} target="_blank" rel="noopener noreferrer" aria-label="Ver en la web" title="Ver en la web"
        className="grid size-9 place-items-center rounded-full text-slate-600 transition-colors hover:bg-slate-100 bento-tactil-44">
        <ExternalLink size={16} aria-hidden="true" />
      </a>
      <BotonIcono icono={Copy} etiqueta="Duplicar" onClick={() => setADuplicar(v)} />
      <BotonEnlace to={`/admin/vehiculos/editar/${v.id}`} tamano="chico" icono={Pencil}>Editar</BotonEnlace>
      <BotonIcono icono={Trash2} etiqueta="Eliminar" estilo="cancelar" onClick={() => setABorrar(v)} />
    </>
  );

  const columnas = [
    {
      titulo: 'Vehículo',
      ancho: 'minmax(0,2.2fr)',
      celda: (v) => (
        <span className="flex w-full items-center gap-3 text-left">
          {fotoDe(v) ? <img src={fotoDe(v)} alt="" className="h-11 w-16 shrink-0 rounded-[12px] bg-slate-100 object-cover" loading="lazy" /> : <Ficha icono={Car} />}
          <span className="min-w-0">
            <span className="block truncate text-[14px] font-semibold text-slate-900">{nombreDe(v)}</span>
            <span className="block truncate text-[12px] font-normal text-slate-500">{[v.version, v.año].filter(Boolean).join(' · ')}</span>
          </span>
        </span>
      ),
    },
    { titulo: 'Tipo', ancho: 'minmax(0,0.8fr)', celda: (v) => (v.categoria ? <Chip tono="violeta">{etiqueta(v.categoria)}</Chip> : '—') },
    { titulo: 'Precio', ancho: 'minmax(0,0.9fr)', celda: (v) => <span className="font-display text-[15px] font-bold text-slate-900">{precio(v.precio)}</span> },
    { titulo: 'Stock', ancho: '70px', celda: (v) => (Number(v.stock) > 0 ? v.stock : <Chip tono="mal">0</Chip>) },
    {
      titulo: 'Estado',
      ancho: 'minmax(0,1fr)',
      celda: (v) => (
        <>
          {v.disponible ? <Chip tono="bien">Disponible</Chip> : <Chip tono="apagado">Oculto</Chip>}
          {v.destacado ? <Chip tono="naranja" icono={Star}>Más vendido</Chip> : null}
        </>
      ),
    },
    { titulo: 'Acciones', ancho: '260px', celda: (v) => <span className="flex items-center justify-end gap-1">{acciones(v)}</span> },
  ];

  const hayFiltros = busqueda || marcaId !== 'todas' || estado !== 'todos';

  return (
    <Escena
      titulo="Vehículos"
      subtitulo="Todo lo que se publica en la web, con precio, stock y fotos"
      icono={Car}
      acciones={<BotonEnlace to="/admin/vehiculos/nuevo" estilo="oscuro" icono={Plus}>Nuevo vehículo</BotonEnlace>}
    >
      <Grilla>
        <Cifra etiqueta="En el catálogo" valor={isLoading ? '—' : String(vehiculos.length)} nota="vehículos cargados" icono={Car} tono="azul" />
        <Cifra etiqueta="Disponibles" valor={isLoading ? '—' : String(disponibles)} nota="se ven en la web" icono={CheckCircle2} tono="bien" />
        <Cifra etiqueta="Más vendidos" valor={isLoading ? '—' : String(destacados)} nota="con el cartel en la web" icono={Star} tono="naranja" />
        <Cifra etiqueta="Sin stock" valor={isLoading ? '—' : String(sinStock)} nota={sinStock ? 'revisá si siguen publicados' : 'todo con stock'} icono={PackageX} tono={sinStock ? 'mal' : 'apagado'} />

        <Bloque
          lleno
          titulo={`${lista.length} ${lista.length === 1 ? 'vehículo' : 'vehículos'}`}
          nota={hayFiltros ? 'Con los filtros elegidos' : 'Los más nuevos primero'}
          icono={SlidersHorizontal}
          accion={hayFiltros ? <Boton tamano="chico" estilo="fantasma" onClick={() => { setBusqueda(''); setMarcaId('todas'); setEstado('todos'); }}>Limpiar filtros</Boton> : null}
          bajoElTitulo={(
            <div className="mb-4 space-y-3 px-6 md:px-7">
              <div className="flex flex-wrap items-center gap-2">
                <Buscador etiqueta="Buscar modelo, versión o año" valor={busqueda} alCambiar={setBusqueda} />
                <Selector id="orden" aria-label="Ordenar" value={orden} onChange={(e) => setOrden(e.target.value)} envoltorio="w-full sm:w-52" className="h-10 rounded-full bg-white text-sm ring-1 ring-slate-200">
                  {ORDENES.map((o) => <option key={o.valor} value={o.valor}>{o.texto}</option>)}
                </Selector>
              </div>
              <div className="-mx-6 flex gap-2 overflow-x-auto px-6 pb-1 md:mx-0 md:flex-wrap md:px-0">
                <PildorasDeFiltro etiqueta="Marca" valor={marcaId} alCambiar={setMarcaId}
                  opciones={[{ valor: 'todas', texto: 'Todas las marcas' }, ...marcas.map((m) => ({ valor: String(m.id), texto: m.nombre, cuenta: vehiculos.filter((v) => v.marcaId === m.id).length }))]} />
                <span className="mx-1 hidden w-px self-stretch bg-slate-200 md:block" aria-hidden="true" />
                <PildorasDeFiltro etiqueta="Estado" valor={estado} alCambiar={setEstado}
                  opciones={[{ valor: 'todos', texto: 'Todos' }, { valor: 'disponibles', texto: 'Disponibles' }, { valor: 'ocultos', texto: 'Ocultos' }, { valor: 'destacados', texto: 'Más vendidos' }, { valor: 'sinStock', texto: 'Sin stock' }]} />
              </div>
            </div>
          )}
        >
          {isLoading ? (
            <div className="space-y-2 px-6 pb-6">{[0, 1, 2, 3].map((i) => <div key={i} className="h-16 animate-pulse rounded-[16px] bg-slate-100" />)}</div>
          ) : lista.length === 0 ? (
            <Vacio enTarjeta icono={Car} titulo={hayFiltros ? 'Ningún vehículo con esos filtros' : 'Todavía no hay vehículos'}
              texto={hayFiltros ? 'Probá con otra marca o limpiá la búsqueda.' : 'Cargá el primero y aparece en la web.'}
              accion={hayFiltros ? null : <BotonEnlace to="/admin/vehiculos/nuevo" estilo="oscuro" icono={Plus}>Nuevo vehículo</BotonEnlace>} />
          ) : (
            <Tabla
              etiqueta="Vehículos"
              filas={lista}
              clave={(v) => String(v.id)}
              columnas={columnas}
              apagada={(v) => !v.disponible}
              tarjeta={(v) => (
                <Fila
                  key={v.id}
                  ficha={fotoDe(v) ? <Ficha foto={fotoDe(v)} /> : <Ficha icono={Car} />}
                  titulo={nombreDe(v)}
                  detalle={[v.version, v.año, etiqueta(v.categoria)].filter(Boolean).join(' · ')}
                  chips={(
                    <>
                      {v.disponible ? <Chip tono="bien">Disponible</Chip> : <Chip tono="apagado">Oculto</Chip>}
                      {v.destacado ? <Chip tono="naranja" icono={Star}>Más vendido</Chip> : null}
                      {Number(v.stock) === 0 ? <Chip tono="mal">Sin stock</Chip> : null}
                    </>
                  )}
                  derecha={<Monto valor={precio(v.precio)} nota={`Stock ${v.stock ?? 0}`} />}
                  accionesAbajo={acciones(v)}
                />
              )}
            />
          )}
        </Bloque>
      </Grilla>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo="¿Eliminar este vehículo?" icono={Trash2} tono="mal"
        nota={aBorrar ? `${nombreDe(aBorrar)} ${aBorrar.version || ''}` : ''}>
        <Aviso tono="mal" icono={AlertTriangle}>Se borra de la web junto con todas sus fotos y videos. No se puede deshacer.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={borrar.isPending} cargando={borrar.isPending}>Sí, eliminar</Boton>
        </div>
      </Ventana>

      <Ventana abierta={!!aDuplicar} cerrar={() => setADuplicar(null)} titulo="¿Duplicar este vehículo?" icono={Copy} tono="azul"
        nota={aDuplicar ? `${nombreDe(aDuplicar)} ${aDuplicar.version || ''}` : ''}>
        <Aviso icono={Copy}>Se copia la ficha técnica y el precio. La copia queda oculta y sin fotos, para que la completes antes de publicarla.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setADuplicar(null)}>Volver</Boton>
          <Boton estilo="oscuro" icono={Copy} onClick={confirmarDuplicado} disabled={crear.isPending} cargando={crear.isPending}>Duplicar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default VehiculosManage;
