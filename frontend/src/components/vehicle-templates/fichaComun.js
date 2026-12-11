// Lo que comparten las dos fichas de vehículo (Ficha 1 · Showroom y Ficha 2 · Cinematográfica).
// Los colores y la letra salen de la marca: plantilla 1 = azul Subaru, plantilla 2 = rojo Suzuki.

import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gauge, Zap, Cog, Settings2, Fuel, Users, DoorOpen, Mountain } from 'lucide-react';
import { trackLeadWhatsapp, trackIniciarCompra } from '../../services/analytics';
import { waLink, etiqueta, nombreModelo, precioARS } from '../../pages/public/marcaComun';

export { cld, precioARS, nombreModelo, etiqueta, waLink, useAparicion, TELEFONO_URL, TELEFONO_TEXTO, WHATSAPP_TEXTO, DIRECCION, MAPS_URL, EMAIL_URL } from '../../pages/public/marcaComun';

/** 'azul' (Subaru) o 'rojo' (Suzuki), según la plantilla de la marca. */
export const temaDe = (v) => (Number(v?.marca?.plantilla) === 2 ? 'rojo' : 'azul');

export const TIPOS_EQUIPAMIENTO = [
  { valor: 'seguridad', texto: 'Seguridad' },
  { valor: 'tecnologia', texto: 'Tecnología' },
  { valor: 'confort', texto: 'Confort' },
  { valor: 'interior', texto: 'Interior' },
  { valor: 'exterior', texto: 'Exterior' },
  { valor: 'performance', texto: 'Performance' },
];

/** La ficha técnica: solo lo que está cargado. */
export const fichaTecnica = (v) => [
  { Icon: Gauge, rotulo: 'Motor', valor: v.motor },
  { Icon: Zap, rotulo: 'Potencia', valor: v.potencia },
  { Icon: Cog, rotulo: 'Torque', valor: v.torque },
  { Icon: Settings2, rotulo: 'Transmisión', valor: etiqueta(v.transmision) },
  { Icon: Mountain, rotulo: 'Tracción', valor: etiqueta(v.traccion) },
  { Icon: Fuel, rotulo: 'Combustible', valor: etiqueta(v.combustible) },
  { Icon: Users, rotulo: 'Pasajeros', valor: v.pasajeros ? String(v.pasajeros) : '' },
  { Icon: DoorOpen, rotulo: 'Puertas', valor: v.puertas ? String(v.puertas) : '' },
].filter((d) => d.valor);

/** El equipamiento agrupado por tipo, en el orden de TIPOS_EQUIPAMIENTO. */
export const equipamientoPorTipo = (caracteristicas = []) => TIPOS_EQUIPAMIENTO
  .map((t) => ({ ...t, items: caracteristicas.filter((c) => c.tipo === t.valor && c.activa !== false) }))
  .filter((g) => g.items.length > 0);

/**
 * El color elegido y las fotos que le corresponden. Si un color no tiene fotos propias, se ven todas.
 * El color se guarda para que el formulario de compra lo traiga elegido.
 */
export const useColorYFotos = (v) => {
  const colores = useMemo(() => [...(v.colores || [])].sort((a, b) => (a.orden ?? 0) - (b.orden ?? 0)), [v.colores]);
  const [colorId, setColorId] = useState(() => {
    const guardado = typeof window !== 'undefined' ? window.localStorage.getItem(`colorSeleccionadoVehiculo_${v.id}`) : null;
    return colores.some((c) => String(c.colorId) === guardado) ? guardado : null;
  });
  const color = colores.find((c) => String(c.colorId) === String(colorId)) || null;

  const todas = useMemo(() => [...(v.imagenes || [])].sort((a, b) => (b.esPrincipal ? 1 : 0) - (a.esPrincipal ? 1 : 0) || (a.orden ?? 0) - (b.orden ?? 0)), [v.imagenes]);
  const fotos = useMemo(() => {
    if (!color) return todas;
    const propias = todas.filter((i) => String(i.colorVehiculoId) === String(color.colorVehiculoId));
    return propias.length ? propias : todas;
  }, [todas, color]);

  const elegir = (id) => {
    const nuevo = String(id) === String(colorId) ? null : String(id);
    setColorId(nuevo);
    if (nuevo) window.localStorage.setItem(`colorSeleccionadoVehiculo_${v.id}`, nuevo);
  };
  return { colores, color, elegir, fotos, todas };
};

/** Los dos botones de compra: el formulario y WhatsApp. */
export const useCompra = (v, origen) => {
  const navegar = useNavigate();
  const nombre = `${v.marca?.nombre || ''} ${nombreModelo(v.modelo)} ${v.version || ''}`.replace(/\s+/g, ' ').trim();
  return {
    nombre,
    comprar: () => {
      trackIniciarCompra({ modelo: v.modelo, marca: v.marca?.nombre, precioUSD: Number(v.precio) || undefined });
      navegar(`/comprar/${v.id}`);
    },
    whatsapp: (colorNombre) => waLink(`Hola Aumacar! Quiero info del ${nombre}${colorNombre ? ` en color ${colorNombre}` : ''}.`),
    alTocarWhatsapp: () => trackLeadWhatsapp({ modelo: v.modelo, marca: v.marca?.nombre, precioUSD: Number(v.precio) || undefined, origen }),
  };
};

export const precioUSD = (n) => (Number(n) ? precioARS(n) : 'Consultar');

/** Teclado ← → y Escape para el visor de fotos. */
export const useTeclasVisor = (abierto, { anterior, siguiente, cerrar }) => {
  useEffect(() => {
    if (!abierto) return undefined;
    const alTeclear = (e) => {
      if (e.key === 'ArrowLeft') anterior();
      if (e.key === 'ArrowRight') siguiente();
      if (e.key === 'Escape') cerrar();
    };
    const antes = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', alTeclear);
    return () => { window.removeEventListener('keydown', alTeclear); document.body.style.overflow = antes; };
  }, [abierto, anterior, siguiente, cerrar]);
};
