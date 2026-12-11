// /src/pages/public/ComprarForm.jsx
// El formulario de compra, con la estética bento de Manteca (skill "estetica-manteca"):
// a la izquierda los datos en bloques blancos, a la derecha el resumen del auto que acompaña al bajar.
// Al enviar no se guarda nada: arma la orden y la manda por WhatsApp al concesionario.

import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ShoppingBag, User, MapPin, Wallet, Car, Check, MessageCircle, ShieldCheck, RefreshCcw, CalendarCheck, Info, ArrowRight,
} from 'lucide-react';
import { useVehiculo } from '../../hooks/useVehiculos';
import { useColoresVehiculo } from '../../hooks/useColores';
import { trackIniciarCompra, trackFormularioCompleto, trackLeadWhatsapp } from '../../services/analytics';
import {
  Escena, Grilla, Bloque, Campo, Area, Boton, Volver, Ventana, Aviso, Chip, Datos, Dato, Vacio, FLOTA, cn,
} from '../../components/bento';
import { waLink, cld, fotoPrincipal, precioARS, nombreModelo } from './marcaComun';

const PAGOS = [
  { valor: 'transferencia', texto: 'Transferencia', detalle: 'Pago total por banco' },
  { valor: 'efectivo', texto: 'Efectivo', detalle: 'En el concesionario' },
  { valor: 'financiacion', texto: 'Financiación', detalle: 'En cuotas, te armamos el plan' },
];
const ENTREGAS = [
  { valor: 'retiro', texto: 'Lo retiro', detalle: 'En Alvarado 802, Bahía Blanca' },
  { valor: 'envio', texto: 'Envío', detalle: 'Coordinamos el traslado' },
];
const VACIO = { nombre: '', email: '', telefono: '', dni: '', direccion: '', ciudad: '', provincia: '', codigoPostal: '', metodoPago: '', tipoEntrega: '', comentarios: '' };

// Validación simple, en castellano, campo por campo.
const validar = (d) => {
  const e = {};
  if (d.nombre.trim().length < 3) e.nombre = 'Poné tu nombre y apellido.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email.trim())) e.email = 'Revisá el email.';
  if (d.telefono.replace(/\D/g, '').length < 8) e.telefono = 'Poné un teléfono con característica.';
  if (d.dni.replace(/\D/g, '').length < 7) e.dni = 'El DNI tiene 7 u 8 números.';
  if (d.direccion.trim().length < 3) e.direccion = 'Falta la dirección.';
  if (d.ciudad.trim().length < 2) e.ciudad = 'Falta la ciudad.';
  if (d.provincia.trim().length < 2) e.provincia = 'Falta la provincia.';
  if (d.codigoPostal.trim().length < 4) e.codigoPostal = 'Falta el código postal.';
  if (!d.metodoPago) e.metodoPago = 'Elegí cómo querés pagar.';
  if (!d.tipoEntrega) e.tipoEntrega = 'Elegí cómo lo recibís.';
  return e;
};

/** Una opción grande para elegir (cómo pagar, cómo recibirlo). */
function Opcion({ elegida, texto, detalle, onClick }) {
  return (
    <button type="button" onClick={onClick} aria-pressed={elegida}
      className={cn('relative flex w-full flex-col items-start rounded-[20px] p-4 text-left transition-all', elegida ? 'bg-white ring-2 ring-slate-900' : 'bg-slate-50 ring-1 ring-transparent hover:bg-slate-100')}>
      <span className="text-[15px] font-semibold text-slate-900">{texto}</span>
      <span className="text-[12px] text-slate-500">{detalle}</span>
      {elegida ? <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-slate-900 text-white"><Check size={12} strokeWidth={3} aria-hidden="true" /></span> : null}
    </button>
  );
}

const ComprarForm = () => {
  const { id } = useParams();
  const navegar = useNavigate();
  const { data: vehiculoData, isLoading } = useVehiculo(id);
  const { data: coloresData } = useColoresVehiculo(id);
  const vehiculo = vehiculoData?.vehiculo;
  const colores = useMemo(() => coloresData?.colores || [], [coloresData]);

  const [datos, setDatos] = useState(VACIO);
  const [errores, setErrores] = useState({});
  const [colorId, setColorId] = useState(() => window.localStorage.getItem(`colorSeleccionadoVehiculo_${id}`) || '');
  const [enviado, setEnviado] = useState(false);

  // Si el color guardado no es de este auto, el primero.
  useEffect(() => {
    if (colores.length && !colores.some((c) => String(c.colorId) === String(colorId))) setColorId(String(colores[0].colorId));
  }, [colores, colorId]);
  useEffect(() => { if (colorId) window.localStorage.setItem(`colorSeleccionadoVehiculo_${id}`, colorId); }, [colorId, id]);
  useEffect(() => {
    if (vehiculo) trackIniciarCompra({ modelo: vehiculo.modelo, marca: vehiculo.marca?.nombre, precioUSD: Number(vehiculo.precio) || undefined });
  }, [vehiculo]);

  const color = colores.find((c) => String(c.colorId) === String(colorId));
  const cambiar = (campo) => (e) => {
    const valor = e?.target ? e.target.value : e;
    setDatos((d) => ({ ...d, [campo]: valor }));
    if (errores[campo]) setErrores((er) => ({ ...er, [campo]: undefined }));
  };

  const enviar = (e) => {
    e.preventDefault();
    const er = validar(datos);
    setErrores(er);
    if (Object.keys(er).length) {
      const primero = document.getElementById(`compra-${Object.keys(er)[0]}`);
      primero?.focus({ preventScroll: true });
      primero?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    trackFormularioCompleto({ modelo: vehiculo?.modelo, marca: vehiculo?.marca?.nombre });
    setEnviado(true);
  };

  if (isLoading) {
    return <main className="bento min-h-screen px-5 pb-16 pt-28 md:px-8"><div className="mx-auto h-[70vh] max-w-6xl animate-pulse rounded-[28px] bg-white" /></main>;
  }
  if (!vehiculo) {
    return (
      <main className="bento grid min-h-screen place-items-center px-5 pt-24">
        <Vacio icono={Car} titulo="No encontramos ese vehículo" texto="Puede que ya no esté publicado." accion={<Boton estilo="oscuro" onClick={() => navegar('/')}>Volver al inicio</Boton>} />
      </main>
    );
  }

  const nombre = `${vehiculo.marca?.nombre || ''} ${nombreModelo(vehiculo.modelo)}`.trim();
  const foto = fotoPrincipal(vehiculo);
  const pago = PAGOS.find((p) => p.valor === datos.metodoPago);
  const entrega = ENTREGAS.find((p) => p.valor === datos.tipoEntrega);

  const mensaje = [
    '*ORDEN DE COMPRA · VEHÍCULO 0 KM*', '',
    '*Comprador*', `Nombre: ${datos.nombre}`, `Email: ${datos.email}`, `Teléfono: ${datos.telefono}`, `DNI: ${datos.dni}`, '',
    '*Dirección*', datos.direccion, `${datos.ciudad}, ${datos.provincia}`, `CP: ${datos.codigoPostal}`, '',
    '*Vehículo*', `${nombre} ${vehiculo.version || ''}`.trim(), `Color: ${color?.nombre || '-'}`, vehiculo.año ? `Año: ${vehiculo.año}` : null,
    Number(vehiculo.precio) ? `Precio de lista: ${precioARS(vehiculo.precio)} USD` : null, '',
    '*Cómo lo quiero*', `Pago: ${pago?.texto || '-'}`, `Entrega: ${entrega?.texto || '-'}`,
    datos.comentarios.trim() ? `\n*Comentarios*\n${datos.comentarios.trim()}` : null, '',
    'Quedo atento para coordinar los próximos pasos.',
  ].filter((l) => l !== null).join('\n');

  const resumen = (
    <aside className={cn('overflow-hidden rounded-[28px] bg-white lg:sticky lg:top-28', FLOTA)} aria-label="Tu compra">
      <div className="relative aspect-[16/10] bg-slate-100">
        {foto ? <img src={cld(foto, 900)} alt={nombre} className="absolute inset-0 size-full object-cover" /> : null}
        {vehiculo.destacado ? <span className="absolute left-4 top-4"><Chip tono="naranja" className="bg-white/95">Más vendido</Chip></span> : null}
      </div>
      <div className="space-y-5 p-6">
        <div>
          <p className="text-[12px] font-semibold uppercase tracking-[0.14em] text-slate-400">{vehiculo.marca?.nombre} · {vehiculo.año}</p>
          <p className="font-display text-2xl font-bold tracking-tight text-slate-900">{nombreModelo(vehiculo.modelo)}</p>
          <p className="text-[14px] text-slate-500">{(vehiculo.version || '').trim()}</p>
        </div>

        {colores.length > 0 ? (
          <div className="space-y-2">
            <p className="text-[13px] font-semibold text-slate-600">Color: <span className="text-slate-900">{color?.nombre || '—'}</span></p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Color">
              {colores.map((c) => {
                const si = String(c.colorId) === String(colorId);
                return (
                  <button key={c.colorId} type="button" title={c.nombre} aria-label={c.nombre} aria-pressed={si} onClick={() => setColorId(String(c.colorId))}
                    className={cn('grid size-11 place-items-center rounded-full transition-all', si ? 'ring-2 ring-slate-900' : 'ring-1 ring-transparent hover:ring-slate-300')}>
                    <span className="size-8 rounded-full shadow-inner ring-1 ring-inset ring-black/10" style={{ backgroundColor: c.codigoHex || '#ddd' }} />
                  </button>
                );
              })}
            </div>
          </div>
        ) : null}

        <div className="rounded-[20px] bg-slate-50 p-4">
          <p className="text-[13px] text-slate-500">Precio de lista</p>
          <p className="font-display text-[32px] font-bold leading-none tracking-tight text-slate-900">
            {precioARS(vehiculo.precio)}{Number(vehiculo.precio) ? <span className="ml-1 text-sm font-semibold text-slate-400">USD</span> : null}
          </p>
        </div>

        <Datos>
          <Dato titulo="Pago">{pago?.texto || <span className="font-normal text-slate-400">Sin elegir</span>}</Dato>
          <Dato titulo="Entrega">{entrega?.texto || <span className="font-normal text-slate-400">Sin elegir</span>}</Dato>
        </Datos>

        <ul className="space-y-2 text-[13px] text-slate-600">
          <li className="flex items-center gap-2"><ShieldCheck size={16} className="text-emerald-600" aria-hidden="true" /> Garantía oficial de fábrica</li>
          <li className="flex items-center gap-2"><RefreshCcw size={16} className="text-emerald-600" aria-hidden="true" /> Tomamos tu usado como parte de pago</li>
          <li className="flex items-center gap-2"><CalendarCheck size={16} className="text-emerald-600" aria-hidden="true" /> Test drive sin compromiso</li>
        </ul>
      </div>
    </aside>
  );

  return (
    <main className="bento min-h-screen px-5 pb-20 pt-28 md:px-8 lg:pt-32">
      <div className="mx-auto max-w-6xl">
        <Escena
          titulo="Comprá tu 0 km"
          subtitulo="Completá tus datos y te mandamos la orden por WhatsApp para cerrar los detalles"
          icono={ShoppingBag}
          arriba={<Volver onClick={() => navegar(-1)}>Volver a la ficha</Volver>}
        >
          <form onSubmit={enviar} noValidate>
            <Grilla>
              <div className="space-y-5 md:col-span-6 xl:col-span-8">
                <Bloque titulo="Tus datos" nota="Para preparar la orden a tu nombre" icono={User} tono="azul">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Campo id="compra-nombre" etiqueta="Nombre y apellido" autoComplete="name" value={datos.nombre} onChange={cambiar('nombre')} error={errores.nombre} envoltorio="md:col-span-2" />
                    <Campo id="compra-email" etiqueta="Email" type="email" autoComplete="email" inputMode="email" value={datos.email} onChange={cambiar('email')} error={errores.email} />
                    <Campo id="compra-telefono" etiqueta="Teléfono" type="tel" autoComplete="tel" inputMode="tel" placeholder="291 400 0000" value={datos.telefono} onChange={cambiar('telefono')} error={errores.telefono} />
                    <Campo id="compra-dni" etiqueta="DNI" inputMode="numeric" value={datos.dni} onChange={cambiar('dni')} error={errores.dni} />
                  </div>
                </Bloque>

                <Bloque titulo="Dirección" nota="Dónde vivís, para la documentación" icono={MapPin} tono="violeta">
                  <div className="grid gap-4 md:grid-cols-2">
                    <Campo id="compra-direccion" etiqueta="Calle y número" autoComplete="street-address" value={datos.direccion} onChange={cambiar('direccion')} error={errores.direccion} envoltorio="md:col-span-2" />
                    <Campo id="compra-ciudad" etiqueta="Ciudad" autoComplete="address-level2" value={datos.ciudad} onChange={cambiar('ciudad')} error={errores.ciudad} />
                    <Campo id="compra-provincia" etiqueta="Provincia" autoComplete="address-level1" value={datos.provincia} onChange={cambiar('provincia')} error={errores.provincia} />
                    <Campo id="compra-codigoPostal" etiqueta="Código postal" autoComplete="postal-code" value={datos.codigoPostal} onChange={cambiar('codigoPostal')} error={errores.codigoPostal} />
                  </div>
                </Bloque>

                <Bloque titulo="Cómo lo querés" nota="Pago y entrega" icono={Wallet} tono="bien">
                  <div className="space-y-5">
                    <fieldset id="compra-metodoPago" tabIndex={-1} className="space-y-2 outline-none">
                      <legend className="mb-1.5 text-[13px] font-semibold text-slate-600">Cómo pagás</legend>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {PAGOS.map((p) => <Opcion key={p.valor} {...p} elegida={datos.metodoPago === p.valor} onClick={() => cambiar('metodoPago')(p.valor)} />)}
                      </div>
                      {errores.metodoPago ? <p className="text-[12px] font-semibold text-rose-600">{errores.metodoPago}</p> : null}
                    </fieldset>
                    <fieldset id="compra-tipoEntrega" tabIndex={-1} className="space-y-2 outline-none">
                      <legend className="mb-1.5 text-[13px] font-semibold text-slate-600">Cómo lo recibís</legend>
                      <div className="grid gap-2.5 sm:grid-cols-2">
                        {ENTREGAS.map((p) => <Opcion key={p.valor} {...p} elegida={datos.tipoEntrega === p.valor} onClick={() => cambiar('tipoEntrega')(p.valor)} />)}
                      </div>
                      {errores.tipoEntrega ? <p className="text-[12px] font-semibold text-rose-600">{errores.tipoEntrega}</p> : null}
                    </fieldset>
                    <Area id="compra-comentarios" etiqueta="Comentarios (opcional)" placeholder="Por ejemplo: quiero entregar mi usado, o consultar cuotas" rows={3} value={datos.comentarios} onChange={cambiar('comentarios')} />
                  </div>
                </Bloque>

                {Object.values(errores).some(Boolean) ? <Aviso tono="mal" icono={Info}>Faltan algunos datos: están marcados en rojo.</Aviso> : null}

                <div className="flex flex-col-reverse gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <p className="flex items-center gap-2 text-[13px] text-slate-500"><Info size={15} aria-hidden="true" /> No se cobra nada ahora: es una orden para coordinar.</p>
                  <Boton type="submit" estilo="principal" tamano="grande" icono={Check}>Revisar y enviar</Boton>
                </div>
              </div>

              <div className="md:col-span-6 xl:col-span-4 max-xl:order-first">{resumen}</div>
            </Grilla>
          </form>
        </Escena>
      </div>

      <Ventana abierta={enviado} cerrar={() => setEnviado(false)} ancha icono={MessageCircle} tono="bien" titulo="Tu orden está lista" nota="Mandala por WhatsApp y te contestamos enseguida">
        <div className="space-y-5">
          <div className="flex items-center gap-4 rounded-[20px] bg-slate-50 p-3">
            {foto ? <img src={cld(foto, 300)} alt="" className="h-16 w-24 shrink-0 rounded-[14px] object-cover" /> : null}
            <div className="min-w-0">
              <p className="font-display text-lg font-bold tracking-tight text-slate-900">{nombre}</p>
              <p className="text-[13px] text-slate-500">{[vehiculo.version, color?.nombre].filter(Boolean).join(' · ')}</p>
            </div>
            <p className="ml-auto hidden font-display text-xl font-bold text-slate-900 sm:block">{precioARS(vehiculo.precio)}</p>
          </div>
          <Datos>
            <Dato titulo="A nombre de">{datos.nombre}</Dato>
            <Dato titulo="Contacto">{datos.telefono} · {datos.email}</Dato>
            <Dato titulo="Pago">{pago?.texto}</Dato>
            <Dato titulo="Entrega">{entrega?.texto}</Dato>
          </Datos>
          <Aviso tono="bien" icono={Check}>Al tocar el botón se abre WhatsApp con la orden ya escrita: solo tenés que enviarla. Te ayudamos con disponibilidad, financiación, test drive, entrega y tu usado.</Aviso>
          <a
            href={waLink(mensaje)}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackLeadWhatsapp({ modelo: vehiculo.modelo, marca: vehiculo.marca?.nombre, precioUSD: Number(vehiculo.precio) || undefined, origen: 'formulario_compra' })}
            className="flex h-14 w-full items-center justify-center gap-2 rounded-full bg-emerald-600 px-7 text-base font-semibold text-white shadow-[0_10px_24px_-10px_rgba(5,150,105,0.7)] transition-all hover:bg-emerald-500 active:scale-[0.97]"
          >
            <MessageCircle size={19} aria-hidden="true" /> Enviar por WhatsApp <ArrowRight size={18} aria-hidden="true" />
          </a>
          <Boton ancho estilo="fantasma" onClick={() => setEnviado(false)}>Corregir algún dato</Boton>
        </div>
      </Ventana>
    </main>
  );
};

export default ComprarForm;
