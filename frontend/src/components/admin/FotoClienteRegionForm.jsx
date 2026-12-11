// src/components/admin/FotoClienteRegionForm.jsx
// Una foto de clientes por región (la que la home muestra según dónde está quien entra).
// Estética bento de Manteca; va adentro de una Ventana.

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check, MapPin } from 'lucide-react';
import { useCreateFotoClienteRegion, useUpdateFotoClienteRegion } from '../../hooks/useFotosClientesRegion';
import { Campo, Area, Interruptor, Boton, ErrorDeEnvio, SubirArchivo } from '../bento';

const esquema = z.object({
  ciudad: z.string().min(2, 'Al menos 2 letras'),
  provincia: z.string().optional(),
  pais: z.string().optional(),
  latitud: z.string().optional(),
  longitud: z.string().optional(),
  radioKm: z.number({ invalid_type_error: 'Poné un número' }).min(1, 'Mínimo 1 km').max(500, 'Máximo 500 km'),
  textoDescriptivo: z.string().max(300, 'Máximo 300 letras').optional(),
  titulo: z.string().optional(),
  descripcion: z.string().optional(),
  orden: z.number({ invalid_type_error: 'Poné un número' }).min(0, 'Desde 0'),
  activo: z.boolean(),
});

const texto = (v) => (v === null || v === undefined ? '' : String(v));

const FotoClienteRegionForm = ({ foto, onSuccess, onCancel }) => {
  const editando = !!foto;
  const crear = useCreateFotoClienteRegion();
  const actualizar = useUpdateFotoClienteRegion();
  const [vista, setVista] = useState(foto?.urlImagen || null);
  const [archivo, setArchivo] = useState(null);
  const [errorEnvio, setErrorEnvio] = useState(null);
  const [ubicando, setUbicando] = useState(false);

  const { register, handleSubmit, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      ciudad: texto(foto?.ciudad), provincia: texto(foto?.provincia), pais: texto(foto?.pais) || 'Argentina',
      latitud: texto(foto?.latitud), longitud: texto(foto?.longitud), radioKm: Number(foto?.radioKm) || 50,
      textoDescriptivo: texto(foto?.textoDescriptivo), titulo: texto(foto?.titulo), descripcion: texto(foto?.descripcion),
      orden: Number(foto?.orden) || 0, activo: foto ? foto.activo !== false : true,
    },
  });

  // Completa latitud y longitud con la ubicación de esta computadora (si el navegador lo permite).
  const usarMiUbicacion = () => {
    if (!navigator.geolocation) return;
    setUbicando(true);
    navigator.geolocation.getCurrentPosition(
      (p) => { setValue('latitud', p.coords.latitude.toFixed(6)); setValue('longitud', p.coords.longitude.toFixed(6)); setUbicando(false); },
      () => setUbicando(false),
      { timeout: 8000 },
    );
  };

  const alGuardar = async (d) => {
    setErrorEnvio(null);
    if (!editando && !archivo) { setErrorEnvio('Falta la foto.'); return; }
    const fd = new FormData();
    ['ciudad', 'provincia', 'pais', 'latitud', 'longitud', 'textoDescriptivo', 'titulo', 'descripcion'].forEach((k) => { if (d[k]) fd.append(k, d[k]); });
    fd.append('radioKm', d.radioKm);
    fd.append('orden', d.orden);
    fd.append('activo', d.activo);
    if (archivo) fd.append('imagen', archivo);
    try {
      if (editando) await actualizar.mutateAsync({ id: foto.id, data: fd });
      else await crear.mutateAsync(fd);
      onSuccess?.();
    } catch (error) {
      setErrorEnvio(error?.response?.data?.error || error?.message || 'No se pudo guardar la foto.');
    }
  };

  return (
    <form onSubmit={handleSubmit(alGuardar)} className="space-y-5" encType="multipart/form-data" noValidate>
      <SubirArchivo etiqueta="Foto de los clientes" vista={vista} alElegir={(f) => { setArchivo(f); setVista(URL.createObjectURL(f)); }} proporcion="aspect-[4/3]" ayuda="Clientes con su auto, en el concesionario o en la entrega" />

      <div className="grid gap-4 sm:grid-cols-3">
        <Campo id="foto-ciudad" etiqueta="Ciudad" placeholder="Bahía Blanca" error={errors.ciudad?.message} {...register('ciudad')} />
        <Campo id="foto-provincia" etiqueta="Provincia" placeholder="Buenos Aires" {...register('provincia')} />
        <Campo id="foto-pais" etiqueta="País" {...register('pais')} />
      </div>

      <Area id="foto-texto" etiqueta="Texto de la foto" placeholder="Familias de Bahía Blanca que ya eligieron Aumacar" rows={2} error={errors.textoDescriptivo?.message} {...register('textoDescriptivo')} />

      <div className="space-y-3 rounded-[20px] bg-slate-50 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[13px] font-semibold text-slate-600">Dónde se muestra</p>
          <Boton tamano="chico" icono={MapPin} onClick={usarMiUbicacion} cargando={ubicando}>Usar mi ubicación</Boton>
        </div>
        <div className="grid gap-3 sm:grid-cols-3">
          <Campo id="foto-lat" etiqueta="Latitud" placeholder="-38.7183" className="bg-white" {...register('latitud')} />
          <Campo id="foto-lng" etiqueta="Longitud" placeholder="-62.2663" className="bg-white" {...register('longitud')} />
          <Campo id="foto-radio" etiqueta="Radio (km)" type="number" min="1" max="500" className="bg-white" error={errors.radioKm?.message} {...register('radioKm', { valueAsNumber: true })} />
        </div>
        <p className="text-[12px] text-slate-500">La home muestra esta foto a quien entra desde menos de ese radio.</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <Campo id="foto-titulo" etiqueta="Título (opcional)" {...register('titulo')} />
        <Campo id="foto-orden" etiqueta="Orden" type="number" min="0" error={errors.orden?.message} {...register('orden', { valueAsNumber: true })} />
      </div>
      <Area id="foto-desc" etiqueta="Descripción (opcional)" rows={2} {...register('descripcion')} />
      <Interruptor id="foto-activo" etiqueta="Se muestra en la web" {...register('activo')} />

      <ErrorDeEnvio mensaje={errorEnvio} />
      <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white/95 px-6 py-4 backdrop-blur sm:-mx-8 sm:-mb-8 sm:flex-row sm:justify-end sm:px-8">
        {onCancel ? <Boton onClick={onCancel}>Cancelar</Boton> : null}
        <Boton type="submit" estilo="principal" icono={Check} disabled={isSubmitting} cargando={isSubmitting}>{editando ? 'Guardar cambios' : 'Subir foto'}</Boton>
      </div>
    </form>
  );
};

export default FotoClienteRegionForm;
