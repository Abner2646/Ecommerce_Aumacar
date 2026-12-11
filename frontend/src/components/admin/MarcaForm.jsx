// /src/components/admin/MarcaForm.jsx
// Alta y edición de una marca, con la estética bento de Manteca. Va adentro de una Ventana.

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check } from 'lucide-react';
import { useCreateMarca, useUpdateMarca } from '../../hooks/useMarcas';
import { Campo, Area, Interruptor, Boton, ErrorDeEnvio, SubirArchivo, cn } from '../bento';

const esquema = z.object({
  nombre: z.string().min(2, 'Al menos 2 letras'),
  slug: z.string().min(2, 'Al menos 2 letras').regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones'),
  descripcion: z.string().optional(),
  activa: z.boolean(),
  plantilla: z.number().min(1).max(2),
});

const aSlug = (texto) => texto.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/\s+/g, '-').replace(/[^\w-]+/g, '').replace(/--+/g, '-').replace(/^-+|-+$/g, '');

const PLANTILLAS = [
  { valor: 1, titulo: 'Plantilla 1 · azul', detalle: 'Como la home, en azul y con la letra de Subaru.', color: 'bg-gradient-to-br from-[#0B3A8C] to-[#2F7BF0]' },
  { valor: 2, titulo: 'Plantilla 2 · roja', detalle: 'Como la home, en rojo y con la letra de Suzuki.', color: 'bg-gradient-to-br from-[#B5000B] to-[#FF2D2D]' },
];

/** Un archivo con su vista previa: el que ya estaba o el recién elegido. */
const useArchivo = (inicial) => {
  const [vista, setVista] = useState(inicial || null);
  const [archivo, setArchivo] = useState(null);
  const elegir = (f) => { setArchivo(f); setVista(URL.createObjectURL(f)); };
  return { vista, archivo, elegir };
};

const MarcaForm = ({ marca, onSuccess, onCancel }) => {
  const editando = !!marca;
  const crear = useCreateMarca();
  const actualizar = useUpdateMarca();
  const [errorEnvio, setErrorEnvio] = useState(null);

  const logo = useArchivo(marca?.logo);
  const fotoPresentacion = useArchivo(marca?.fotoPresentacion);
  const fotoDelMedio = useArchivo(marca?.fotoDelMedio);
  const videoPortada = useArchivo(marca?.videoPortada);
  const videoPresentacion = useArchivo(marca?.videoPresentacion);

  const { register, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      nombre: marca?.nombre || '',
      slug: marca?.slug || '',
      descripcion: marca?.descripcion || '',
      activa: marca ? marca.activa !== false : true,
      plantilla: Number(marca?.plantilla) === 2 ? 2 : 1,
    },
  });
  const plantilla = watch('plantilla');

  const alEscribirNombre = (e) => {
    setValue('nombre', e.target.value, { shouldValidate: !!errors.nombre });
    if (!editando || !marca?.slug) setValue('slug', aSlug(e.target.value));
  };

  const alGuardar = async (datos) => {
    setErrorEnvio(null);
    if (!editando && !logo.archivo) { setErrorEnvio('Falta el logo de la marca.'); return; }
    const fd = new FormData();
    fd.append('nombre', datos.nombre);
    fd.append('slug', datos.slug);
    if (datos.descripcion) fd.append('descripcion', datos.descripcion);
    fd.append('activa', datos.activa);
    fd.append('orden', marca?.orden ?? 0);
    fd.append('colorPrimario', marca?.colorPrimario || '#000000');
    fd.append('colorSecundario', marca?.colorSecundario || '#FFFFFF');
    fd.append('plantilla', datos.plantilla);
    if (logo.archivo) fd.append('logo', logo.archivo);
    if (fotoPresentacion.archivo) fd.append('fotoPresentacion', fotoPresentacion.archivo);
    if (fotoDelMedio.archivo) fd.append('fotoDelMedio', fotoDelMedio.archivo);
    if (videoPresentacion.archivo) fd.append('videoPresentacion', videoPresentacion.archivo);
    if (videoPortada.archivo) fd.append('videoPortada', videoPortada.archivo);
    try {
      if (editando) await actualizar.mutateAsync({ id: marca.id, data: fd });
      else await crear.mutateAsync(fd);
      onSuccess?.();
    } catch (error) {
      setErrorEnvio(error?.response?.data?.error || error?.response?.data?.message || error?.message || 'No se pudo guardar la marca.');
    }
  };

  return (
    <form onSubmit={handleSubmit(alGuardar)} className="space-y-6" encType="multipart/form-data" noValidate>
      <div className="grid gap-4 sm:grid-cols-[9rem_minmax(0,1fr)]">
        <div className="w-36 sm:w-auto"><SubirArchivo etiqueta="Logo" vista={logo.vista} alElegir={logo.elegir} maxMB={2} proporcion="aspect-square" contener /></div>
        <div className="space-y-4">
          <Campo id="marca-nombre" etiqueta="Nombre" placeholder="Subaru" error={errors.nombre?.message} {...register('nombre')} onChange={alEscribirNombre} />
          <Campo id="marca-slug" etiqueta="Dirección en la web" placeholder="subaru" error={errors.slug?.message} ayuda={`Se ve en aumacar…/marca/${watch('slug') || 'subaru'}`} {...register('slug')} />
        </div>
      </div>

      <Area id="marca-descripcion" etiqueta="Frase de la marca" placeholder="Seguridad japonesa todo terreno" rows={3} {...register('descripcion')} />

      <fieldset className="space-y-2">
        <legend className="mb-1.5 text-[13px] font-semibold text-slate-600">Diseño de la página</legend>
        <div className="grid gap-2.5 sm:grid-cols-2">
          {PLANTILLAS.map((p) => {
            const elegida = Number(plantilla) === p.valor;
            return (
              <label key={p.valor} className={cn('relative flex cursor-pointer gap-3 rounded-[20px] p-3.5 ring-1 transition-all', elegida ? 'bg-white ring-2 ring-slate-900' : 'bg-slate-50 ring-transparent hover:bg-slate-100')}>
                <input type="radio" className="sr-only" value={p.valor} checked={elegida} onChange={() => setValue('plantilla', p.valor)} name="plantilla" />
                <span className={cn('size-12 shrink-0 rounded-[14px]', p.color)} aria-hidden="true" />
                <span className="min-w-0">
                  <span className="block text-sm font-semibold text-slate-900">{p.titulo}</span>
                  <span className="block text-[12px] leading-snug text-slate-500">{p.detalle}</span>
                </span>
                {elegida ? <span className="absolute right-3 top-3 grid size-5 place-items-center rounded-full bg-slate-900 text-white"><Check size={12} strokeWidth={3} aria-hidden="true" /></span> : null}
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-3">
        <p className="text-[13px] font-semibold text-slate-600">Fotos y videos de la página</p>
        <div className="grid gap-4 sm:grid-cols-2">
          <SubirArchivo etiqueta="Video de portada" tipo="video" maxMB={20} vista={videoPortada.vista} alElegir={videoPortada.elegir} ayuda="El que se ve de fondo arriba de todo" />
          <SubirArchivo etiqueta="Foto de portada" vista={fotoPresentacion.vista} alElegir={fotoPresentacion.elegir} ayuda="Se ve mientras carga el video" />
          <SubirArchivo etiqueta="Video del medio" tipo="video" maxMB={20} vista={videoPresentacion.vista} alElegir={videoPresentacion.elegir} ayuda="El del bloque de tecnología" />
          <SubirArchivo etiqueta="Foto del medio" vista={fotoDelMedio.vista} alElegir={fotoDelMedio.elegir} ayuda="La de la banda “Diseñado para cualquier terreno”" />
        </div>
      </div>

      <Interruptor id="marca-activa" etiqueta="Se ve en la web" detalle="Apagada, la marca y su página quedan ocultas" {...register('activa')} />

      <ErrorDeEnvio mensaje={errorEnvio} />

      <div className="sticky bottom-0 -mx-6 -mb-6 flex flex-col-reverse gap-2 border-t border-slate-100 bg-white/95 px-6 py-4 backdrop-blur sm:-mx-8 sm:-mb-8 sm:flex-row sm:justify-end sm:px-8">
        {onCancel ? <Boton onClick={onCancel}>Cancelar</Boton> : null}
        <Boton type="submit" estilo="principal" icono={Check} disabled={isSubmitting} cargando={isSubmitting}>
          {editando ? 'Guardar cambios' : 'Crear marca'}
        </Boton>
      </div>
    </form>
  );
};

export default MarcaForm;
