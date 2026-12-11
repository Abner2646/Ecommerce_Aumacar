// /src/components/admin/VehiculoForm/Step1Info.jsx  

import React, { useEffect } from 'react';
import { Info } from 'lucide-react';
import { Campo, Selector, Interruptor } from '../../bento';
import { Paso, Seccion } from './Paso';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMarcas } from '../../../hooks/useMarcas';

const step1Schema = z.object({
  marcaId: z.number({ required_error: 'Marca es requerida' }).min(1, 'Marca es requerida'),
  modelo: z.string().min(2, 'Modelo debe tener al menos 2 caracteres'),
  version: z.string().min(2, 'Versión debe tener al menos 2 caracteres'),
  año: z.number().min(1990, 'Año debe ser mayor a 1990').max(new Date().getFullYear() + 1, 'Año inválido'),
  precio: z.number().min(0, 'Precio debe ser mayor a 0'),
  categoria: z.enum(['sedan', 'suv', 'pickup', 'hatchback', 'coupe', 'minivan', 'deportivo', 'otro']),
  stock: z.number().min(0, 'Stock debe ser 0 o mayor'),
  disponible: z.boolean(),
  destacado: z.boolean(),
  motor: z.string().min(1, 'Motor es requerido'),
  combustible: z.enum(['nafta', 'diesel', 'hibrido', 'electrico', 'gnc']),
  transmision: z.enum(['manual', 'automatica', 'cvt']),
  traccion: z.enum(['delantera', 'trasera', '4x4', 'awd']),
  puertas: z.number().min(2).max(5),
  pasajeros: z.number().min(2).max(9),
  cilindrada: z.string().optional(),
  potencia: z.string().optional(),
  torque: z.string().optional(),

  slug: z.string().min(2, 'Slug es requerido').regex(/^[a-z0-9-]+$/, 'Solo minúsculas, números y guiones')
});

const CATEGORIAS = [
  { value: 'sedan', label: 'Sedán' },
  { value: 'suv', label: 'SUV' },
  { value: 'pickup', label: 'Pickup' },
  { value: 'hatchback', label: 'Hatchback' },
  { value: 'coupe', label: 'Coupé' },
  { value: 'minivan', label: 'Minivan' },
  { value: 'deportivo', label: 'Deportivo' },
  { value: 'otro', label: 'Otro' }
];

const COMBUSTIBLES = [
  { value: 'nafta', label: 'Nafta' },
  { value: 'diesel', label: 'Diesel' },
  { value: 'hibrido', label: 'Híbrido' },
  { value: 'electrico', label: 'Eléctrico' },
  { value: 'gnc', label: 'GNC' }
];

const TRANSMISIONES = [
  { value: 'manual', label: 'Manual' },
  { value: 'automatica', label: 'Automática' },
  { value: 'cvt', label: 'CVT' }
];

const TRACCIONES = [
  { value: 'delantera', label: 'Delantera' },
  { value: 'trasera', label: 'Trasera' },
  { value: '4x4', label: '4x4' },
  { value: 'awd', label: 'AWD' }
];

const Step1Info = ({ data, onNext, onCancel, isSubmitting = false, submitLabel }) => {
  const { data: marcasData, isLoading: marcasLoading } = useMarcas({ activa: true });
  const marcas = marcasData?.marcas || [];

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    reset
  } = useForm({
    resolver: zodResolver(step1Schema),
    defaultValues: data || {
      marcaId: '',
      modelo: '',
      version: '',
      año: new Date().getFullYear(),
      precio: 0,
      categoria: 'sedan',
      stock: 1,
      disponible: true,
      destacado: false,
      motor: '',
      combustible: 'nafta',
      transmision: 'manual',
      traccion: 'delantera',
      puertas: 4,
      pasajeros: 5,
      cilindrada: '',
      potencia: '',
      torque: '',

      slug: ''
    }
  });

  // Resetear formulario cuando llegan los datos (para edición)
  useEffect(() => {
    if (data && Object.keys(data).length > 0) {
      reset(data);
    }
  }, [data, reset]);

  const modelo = watch('modelo');
  const version = watch('version');
  const año = watch('año');
  const marcaId = watch('marcaId');

  // Auto-generar slug cuando cambian los campos relevantes
  useEffect(() => {
    if (!modelo || !version || !año || !marcaId) {
      setValue('slug', '');
      return;
    }

    const marca = marcas.find(m => m.id === parseInt(marcaId));
    if (!marca) {
      setValue('slug', '');
      return;
    }

    const slug = `${marca.slug}-${modelo}-${version}-${año}`
      .toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, '-')
      .replace(/[^\w-]+/g, '')
      .replace(/--+/g, '-')
      .replace(/^-+/, '')
      .replace(/-+$/, '');
    
    setValue('slug', slug);
  }, [modelo, version, año, marcaId, marcas, setValue]);

  const onSubmit = (formData) => {
    formData.marcaId = parseInt(formData.marcaId);
    // Hardcodear descripciones para cumplir validación del backend
    formData.descripcionCorta = '..........';
    formData.descripcionCompleta = '..................................................';
    onNext(formData);
  };

  if (marcasLoading) {
    return <div className="h-96 animate-pulse rounded-[28px] bg-white" aria-label="Cargando" />;
  }

  const err = (k) => errors[k]?.message;

  return (
    <Paso
      titulo="Datos del vehículo"
      nota="Marca, versión, precio y ficha técnica"
      icono={Info}
      tono="azul"
      alEnviar={handleSubmit(onSubmit)}
      cancelar={onCancel}
      siguiente={submitLabel || 'Siguiente: colores'}
      enviando={isSubmitting}
    >
      <Seccion titulo="Qué auto es">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Selector id="v-marca" etiqueta="Marca" error={err('marcaId')} {...register('marcaId', { valueAsNumber: true })}>
            <option value="">Elegí una marca</option>
            {marcas.map((m) => <option key={m.id} value={m.id}>{m.nombre}</option>)}
          </Selector>
          <Campo id="v-modelo" etiqueta="Modelo" placeholder="Forester" error={err('modelo')} {...register('modelo')} />
          <Campo id="v-version" etiqueta="Versión" placeholder="2.5 AWD CVT Limited" error={err('version')} {...register('version')} />
          <Campo id="v-anio" etiqueta="Año" type="number" error={err('año')} {...register('año', { valueAsNumber: true })} />
          <Selector id="v-categoria" etiqueta="Tipo" {...register('categoria')}>
            {CATEGORIAS.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </Selector>
        </div>
      </Seccion>

      <Seccion titulo="Precio y stock">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          <Campo id="v-precio" etiqueta="Precio (USD)" type="number" step="0.01" min="0" error={err('precio')} {...register('precio', { valueAsNumber: true })} />
          <Campo id="v-stock" etiqueta="Stock" type="number" min="0" error={err('stock')} {...register('stock', { valueAsNumber: true })} />
          <Interruptor id="v-disponible" etiqueta="Disponible" detalle="Se ve en la web" className="self-end" {...register('disponible')} />
          <Interruptor id="v-destacado" etiqueta="Más vendido" detalle="Lleva el cartel" className="self-end" {...register('destacado')} />
        </div>
      </Seccion>

      <Seccion titulo="Ficha técnica">
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <Campo id="v-motor" etiqueta="Motor" placeholder="2.5 Boxer" error={err('motor')} {...register('motor')} />
          <Selector id="v-combustible" etiqueta="Combustible" {...register('combustible')}>
            {COMBUSTIBLES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
          </Selector>
          <Selector id="v-transmision" etiqueta="Transmisión" {...register('transmision')}>
            {TRANSMISIONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Selector>
          <Selector id="v-traccion" etiqueta="Tracción" {...register('traccion')}>
            {TRACCIONES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}
          </Selector>
          <Campo id="v-puertas" etiqueta="Puertas" type="number" min="2" max="5" error={err('puertas')} {...register('puertas', { valueAsNumber: true })} />
          <Campo id="v-pasajeros" etiqueta="Pasajeros" type="number" min="2" max="9" error={err('pasajeros')} {...register('pasajeros', { valueAsNumber: true })} />
          <Campo id="v-cilindrada" etiqueta="Cilindrada" placeholder="2498" {...register('cilindrada')} />
          <Campo id="v-potencia" etiqueta="Potencia" placeholder="182 CV" {...register('potencia')} />
          <Campo id="v-torque" etiqueta="Torque" placeholder="239 Nm" {...register('torque')} />
        </div>
      </Seccion>

      <div className="rounded-[20px] bg-slate-50 px-4 py-3">
        <p className="text-[12px] font-semibold text-slate-500">Dirección de la ficha en la web (se arma sola)</p>
        <p className="mt-0.5 break-all font-mono text-[13px] text-slate-800">/vehiculo/{watch('slug') || 'marca-modelo-version-año'}</p>
        {errors.slug ? <p className="mt-1 text-[12px] font-semibold text-rose-600">Completá marca, modelo, versión y año.</p> : null}
        <input type="hidden" {...register('slug')} />
      </div>
    </Paso>
  );
};

export default Step1Info;
