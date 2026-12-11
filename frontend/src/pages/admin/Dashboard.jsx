// /src/pages/admin/Dashboard.jsx
// Resumen del panel, con la estética bento de Manteca: cifras arriba, lo que se recorre abajo.

import React from 'react';
import { Gauge, Car, Tag, ListChecks, Plus, CheckCircle2, Star, PackageX, ExternalLink, Palette } from 'lucide-react';
import { useMarcas } from '../../hooks/useMarcas';
import { useVehiculos } from '../../hooks/useVehiculos';
import { useCaracteristicas } from '../../hooks/useCaracteristicas';
import {
  Escena, Grilla, Bloque, Cifra, Chip, Vacio, BotonEnlace, Fila, Filas, Ficha, Monto, Datos, Dato,
} from '../../components/bento';
import { fotoDe, nombreDe, precio } from './comun';

const Dashboard = () => {
  const { data: marcasData, isLoading: cargaMarcas } = useMarcas();
  const { data: vehiculosData, isLoading: cargaVehiculos } = useVehiculos({ limit: 200 });
  const { data: caracData, isLoading: cargaCarac } = useCaracteristicas();

  const marcas = marcasData?.marcas || [];
  const vehiculos = vehiculosData?.vehiculos || [];
  const caracteristicas = caracData?.caracteristicas || [];
  const cargando = cargaMarcas || cargaVehiculos || cargaCarac;

  const disponibles = vehiculos.filter((v) => v.disponible).length;
  const destacados = vehiculos.filter((v) => v.destacado).length;
  const sinStock = vehiculos.filter((v) => Number(v.stock) === 0).length;
  const ultimos = [...vehiculos].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)).slice(0, 6);

  return (
    <Escena
      titulo="Resumen"
      subtitulo="Cómo está el catálogo de la web hoy"
      icono={Gauge}
      acciones={<BotonEnlace to="/admin/vehiculos/nuevo" estilo="oscuro" icono={Plus}>Nuevo vehículo</BotonEnlace>}
    >
      <Grilla>
        <Cifra ancho="mitad" grande etiqueta="Vehículos publicados" valor={cargando ? '—' : String(vehiculos.length)} nota={`${disponibles} disponibles para la venta`} icono={Car} tono="bien" />
        <Cifra etiqueta="Marcas" valor={cargando ? '—' : String(marcas.length)} nota={`${marcas.filter((m) => m.activa).length} activas en la web`} icono={Tag} tono="azul" />
        <Cifra etiqueta="Características" valor={cargando ? '—' : String(caracteristicas.length)} nota={`${caracteristicas.filter((c) => c.activa).length} activas`} icono={ListChecks} tono="violeta" />

        <Bloque
          ancho="dosTercios"
          lleno
          titulo="Últimos vehículos cargados"
          nota="Tocá uno para editarlo"
          icono={Car}
          accion={<BotonEnlace to="/admin/vehiculos" tamano="chico">Ver todos</BotonEnlace>}
        >
          {ultimos.length === 0 && !cargando ? (
            <Vacio enTarjeta titulo="Todavía no hay vehículos" texto="Cargá el primero y aparece en la web." icono={Car}
              accion={<BotonEnlace to="/admin/vehiculos/nuevo" estilo="oscuro" icono={Plus}>Nuevo vehículo</BotonEnlace>} />
          ) : (
            <Filas etiqueta="Últimos vehículos">
              {ultimos.map((v) => (
                <Fila
                  key={v.id}
                  to={`/admin/vehiculos/editar/${v.id}`}
                  ficha={fotoDe(v) ? <Ficha foto={fotoDe(v)} /> : <Ficha icono={Car} />}
                  titulo={nombreDe(v)}
                  detalle={[v.version, v.año].filter(Boolean).join(' · ')}
                  chips={(
                    <>
                      {v.disponible ? <Chip tono="bien">Disponible</Chip> : <Chip tono="apagado">No disponible</Chip>}
                      {v.destacado ? <Chip tono="naranja" icono={Star}>Más vendido</Chip> : null}
                    </>
                  )}
                  derecha={<Monto valor={precio(v.precio)} nota={`Stock ${v.stock ?? 0}`} />}
                />
              ))}
            </Filas>
          )}
        </Bloque>

        <Bloque ancho="tercio" titulo="Estado del catálogo" icono={CheckCircle2} tono="bien">
          <Datos>
            <Dato titulo="Disponibles">{disponibles}</Dato>
            <Dato titulo="No disponibles">{vehiculos.length - disponibles}</Dato>
            <Dato titulo="Más vendidos (destacados)">{destacados}</Dato>
            <Dato titulo={<span className="inline-flex items-center gap-1.5"><PackageX size={14} aria-hidden="true" /> Sin stock</span>}>
              {sinStock > 0 ? <Chip tono="mal">{sinStock}</Chip> : 0}
            </Dato>
          </Datos>
        </Bloque>

        <Bloque ancho="mitad" lleno titulo="Vehículos por marca" icono={Tag} tono="azul">
          <Filas etiqueta="Vehículos por marca">
            {marcas.map((m) => {
              const cuantos = vehiculos.filter((v) => v.marcaId === m.id).length;
              return (
                <Fila
                  key={m.id}
                  ficha={m.logo ? <Ficha foto={m.logo} /> : <Ficha arriba={(m.nombre || '?').charAt(0)} tono="azul" />}
                  titulo={m.nombre}
                  detalle={`Plantilla ${Number(m.plantilla) === 2 ? '2 · roja' : '1 · azul'}`}
                  chips={m.activa ? <Chip tono="bien">Activa</Chip> : <Chip tono="apagado">Oculta</Chip>}
                  derecha={<Monto valor={String(cuantos)} nota={cuantos === 1 ? 'vehículo' : 'vehículos'} />}
                />
              );
            })}
          </Filas>
        </Bloque>

        <Bloque ancho="mitad" titulo="Atajos" icono={ExternalLink}>
          <div className="grid gap-2.5 sm:grid-cols-2">
            <BotonEnlace to="/admin/vehiculos/nuevo" estilo="oscuro" icono={Plus} ancho>Nuevo vehículo</BotonEnlace>
            <BotonEnlace to="/admin/marcas" icono={Tag} ancho>Marcas</BotonEnlace>
            <BotonEnlace to="/admin/caracteristicas" icono={ListChecks} ancho>Características</BotonEnlace>
            <BotonEnlace to="/admin/colores" icono={Palette} ancho>Colores</BotonEnlace>
          </div>
        </Bloque>
      </Grilla>
    </Escena>
  );
};

export default Dashboard;
