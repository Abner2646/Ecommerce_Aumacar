// /src/components/admin/CaracteristicaForm.jsx
// Alta y edición de una característica, con la estética bento de Manteca. Va adentro de una Ventana.

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Check } from 'lucide-react';
import { useCreateCaracteristica, useUpdateCaracteristica } from '../../hooks/useCaracteristicas';
import { Campo, Selector, Interruptor, Boton, ErrorDeEnvio, cn } from '../bento';

export const TIPOS = [
  { valor: 'seguridad', texto: 'Seguridad', tono: 'mal' },
  { valor: 'confort', texto: 'Confort', tono: 'turquesa' },
  { valor: 'tecnologia', texto: 'Tecnología', tono: 'azul' },
  { valor: 'exterior', texto: 'Exterior', tono: 'naranja' },
  { valor: 'interior', texto: 'Interior', tono: 'violeta' },
  { valor: 'performance', texto: 'Performance', tono: 'cielo' },
];
export const tipoDe = (valor) => TIPOS.find((t) => t.valor === valor) || { valor, texto: valor || 'Sin tipo', tono: 'apagado' };

// Íconos de Font Awesome: así los guarda la web y así los muestra en la ficha del vehículo.
const ICONOS = [
  'fa-shield-alt', 'fa-snowflake', 'fa-gauge-high', 'fa-wifi', 'fa-bluetooth', 'fa-camera', 'fa-volume-high', 'fa-sun',
  'fa-car-side', 'fa-bolt', 'fa-mountain', 'fa-award', 'fa-key', 'fa-gears', 'fa-tachometer-alt', 'fa-window-maximize',
  'fa-lightbulb', 'fa-mobile-screen', 'fa-temperature-half', 'fa-couch', 'fa-road', 'fa-gas-pump', 'fa-compass', 'fa-lock',
];

const esquema = z.object({
  nombre: z.string().min(2, 'Al menos 2 letras'),
  icono: z.string().min(2, 'Elegí un ícono'),
  tipo: z.enum(['seguridad', 'confort', 'tecnologia', 'exterior', 'interior', 'performance']),
  activa: z.boolean(),
});

const CaracteristicaForm = ({ caracteristica, onSuccess, onCancel }) => {
  const editando = !!caracteristica;
  const crear = useCreateCaracteristica();
  const actualizar = useUpdateCaracteristica();
  const [errorEnvio, setErrorEnvio] = useState(null);
  const { register, handleSubmit, watch, setValue, formState: { errors, isSubmitting } } = useForm({
    resolver: zodResolver(esquema),
    defaultValues: {
      nombre: caracteristica?.nombre || '',
      icono: caracteristica?.icono || 'fa-shield-alt',
      tipo: caracteristica?.tipo || 'seguridad',
      activa: caracteristica ? caracteristica.activa !== false : true,
    },
  });
  const icono = watch('icono');
  const iconos = ICONOS.includes(icono) ? ICONOS : [icono, ...ICONOS];

  const alGuardar = async (datos) => {
    setErrorEnvio(null);
    try {
      if (editando) await actualizar.mutateAsync({ id: caracteristica.id, data: datos });
      else await crear.mutateAsync(datos);
      onSuccess?.();
    } catch (error) {
      setErrorEnvio(error?.response?.data?.error || error?.response?.data?.message || 'No se pudo guardar.');
    }
  };

  return (
    <form onSubmit={handleSubmit(alGuardar)} className="space-y-5" noValidate>
      <Campo id="carac-nombre" etiqueta="Nombre" placeholder="Control de crucero" error={errors.nombre?.message} {...register('nombre')} />
      <Selector id="carac-tipo" etiqueta="Tipo" error={errors.tipo?.message} {...register('tipo')}>
        {TIPOS.map((t) => <option key={t.valor} value={t.valor}>{t.texto}</option>)}
      </Selector>
      <fieldset>
        <legend className="mb-1.5 text-[13px] font-semibold text-slate-600">Ícono</legend>
        <div className="grid grid-cols-6 gap-1.5 sm:grid-cols-8">
          {iconos.map((i) => (
            <button key={i} type="button" aria-label={i} aria-pressed={icono === i} onClick={() => setValue('icono', i, { shouldValidate: true })}
              className={cn('grid aspect-square place-items-center rounded-[14px] text-[17px] transition-all', icono === i ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-50 text-slate-500 hover:bg-slate-100 hover:text-slate-900')}>
              <i className={`fa-solid ${i}`} aria-hidden="true" />
            </button>
          ))}
        </div>
        {errors.icono ? <p className="mt-1 text-[12px] font-semibold text-rose-600">{errors.icono.message}</p> : null}
      </fieldset>
      <Interruptor id="carac-activa" etiqueta="Activa" detalle="Apagada, no se puede elegir para los vehículos" {...register('activa')} />
      <ErrorDeEnvio mensaje={errorEnvio} />
      <div className="flex flex-col-reverse gap-2 pt-1 sm:flex-row sm:justify-end">
        {onCancel ? <Boton onClick={onCancel}>Cancelar</Boton> : null}
        <Boton type="submit" estilo="principal" icono={Check} disabled={isSubmitting} cargando={isSubmitting}>{editando ? 'Guardar cambios' : 'Crear característica'}</Boton>
      </div>
    </form>
  );
};

export default CaracteristicaForm;
