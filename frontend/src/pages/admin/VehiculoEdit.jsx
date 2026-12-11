// /src/pages/admin/VehiculoEdit.jsx 

import React, { useState, useEffect } from 'react';
import { Car, LogOut, Trash2, ExternalLink, AlertTriangle } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { 
  useVehiculo,
  useUpdateVehiculo, 
  useUpdateVehiculoPartial,
  useAddImages, 
  useAddVideo,
  useDeleteImage,
  useDeleteVideo,
  useAssignCaracteristicas 
} from '../../hooks/useVehiculos';
import { useAssignColoresVehiculo } from '../../hooks/useColores';
import { Pasos } from '../../components/admin/VehiculoForm/Pasos';
import { Escena, Volver, Ventana, Aviso, Boton, Vacio, BotonEnlace } from '../../components/bento';
import Step1Info from '../../components/admin/VehiculoForm/Step1Info';
import Step2Colores from '../../components/admin/VehiculoForm/Step2Colores';
import Step3Images from '../../components/admin/VehiculoForm/Step3Images';
import Step4Videos from '../../components/admin/VehiculoForm/Step4Videos';
import Step5Final from '../../components/admin/VehiculoForm/Step5Final';
import toast from 'react-hot-toast';

const STEPS = [
  { id: 'info', label: 'Datos', description: 'Marca, precio y ficha técnica' },
  { id: 'colores', label: 'Colores', description: 'En qué colores está' },
  { id: 'images', label: 'Fotos', description: 'Generales y por color' },
  { id: 'videos', label: 'Videos', description: 'Opcional' },
  { id: 'final', label: 'Equipamiento', description: 'Características y diseño' }
];

const VehiculoEdit = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [salir, setSalir] = useState(false);
  const [aBorrar, setABorrar] = useState(null); // { tipo: 'foto' | 'video', id }

  // Cargar vehículo
  const { data: vehiculoData, isLoading, refetch } = useVehiculo(id);
  const vehiculo = vehiculoData?.vehiculo;

  // Mutations
  const updateVehiculo = useUpdateVehiculo();
  const updateVehiculoPartial = useUpdateVehiculoPartial();
  const assignColores = useAssignColoresVehiculo();
  const addImages = useAddImages();
  const addVideo = useAddVideo();
  const deleteImage = useDeleteImage();
  const deleteVideo = useDeleteVideo();
  const assignCaracteristicas = useAssignCaracteristicas();

  // Cargar datos iniciales
  useEffect(() => {
    if (vehiculo) {
      setFormData({
        step1: {
          marcaId: vehiculo.marcaId,
          modelo: vehiculo.modelo,
          version: vehiculo.version,
          año: vehiculo.año,
          precio: parseFloat(vehiculo.precio),
          categoria: vehiculo.categoria,
          stock: vehiculo.stock,
          disponible: vehiculo.disponible,
          destacado: vehiculo.destacado,
          motor: vehiculo.motor,
          combustible: vehiculo.combustible,
          transmision: vehiculo.transmision,
          traccion: vehiculo.traccion,
          puertas: vehiculo.puertas,
          pasajeros: vehiculo.pasajeros,
          cilindrada: vehiculo.cilindrada || '',
          potencia: vehiculo.potencia || '',
          torque: vehiculo.torque || '',

          slug: vehiculo.slug
        }
      });
    }
  }, [vehiculo]);

  // Navegación libre por StepIndicator (siempre permitida en edición)
  const handleStepClick = (stepNumber) => {
    setCurrentStep(stepNumber);
  };

  // Step 1: Actualizar info
  const handleStep1Next = async (data) => {
    try {
      await updateVehiculo.mutateAsync({ id, data });
      setFormData(prev => ({ ...prev, step1: data }));
      setCurrentStep(2);
    } catch (error) {
      console.error('Error actualizando vehículo:', error);
      let message = error.response?.data?.error || 'Error al actualizar el vehículo';
      if (message.toLowerCase().includes('slug')) {
        message = 'Ya existe un vehículo con este mismo nombre y versión. Por favor, cámbialos un poco para que el enlace sea único.';
      }
      toast.error(message);
    }
  };

  // Step 2: Actualizar colores
  const handleStep2Next = async (data) => {
    try {
      if (data.colorIds) {
        await assignColores.mutateAsync({
          vehiculoId: id,
          colorIds: data.colorIds
        });
        await refetch(); // Recargar para obtener los colorVehiculoId actualizados
      }
      setFormData(prev => ({ ...prev, step2: data }));
      setCurrentStep(3);
    } catch (error) {
      console.error('Error actualizando colores:', error);
    }
  };

  // Step 3: Subir nuevas imágenes
  const handleStep3Next = async (data) => {
    try {
      if (data.images?.length > 0) {
        // Agrupar imágenes por colorVehiculoId
        const imagesByColor = data.images.reduce((acc, img) => {
          const key = img.colorVehiculoId || 'generic';
          if (!acc[key]) acc[key] = [];
          acc[key].push(img);
          return acc;
        }, {});

        for (const [colorKey, images] of Object.entries(imagesByColor)) {
          const files = images.map(img => img.file);
          const options = {
            esPrincipal: images.some(img => img.esPrincipal),
            orden: 0
          };
          
          if (colorKey !== 'generic') {
            options.colorVehiculoId = colorKey;
          }

          await addImages.mutateAsync({
            vehiculoId: id,
            images: files,
            options
          });
        }
      }
      setFormData(prev => ({ ...prev, step3: data }));
      setCurrentStep(4);
    } catch (error) {
      console.error('Error subiendo imágenes:', error);
    }
  };

  const handleDeleteImage = (imagenId) => setABorrar({ tipo: 'foto', id: imagenId });

  const confirmarBorrado = async () => {
    try {
      if (aBorrar.tipo === 'foto') await deleteImage.mutateAsync(aBorrar.id);
      else await deleteVideo.mutateAsync(aBorrar.id);
      await refetch();
      setABorrar(null);
    } catch (error) {
      toast.error(aBorrar.tipo === 'foto' ? 'No se pudo borrar la foto' : 'No se pudo borrar el video');
    }
  };

  // Step 4: Subir nuevos videos
  const handleStep4Next = async (data) => {
    try {
      if (data.videos?.length > 0) {
        for (const video of data.videos) {
          if (video.status === 'pending') {
            await addVideo.mutateAsync({
              vehiculoId: id,
              video: video.file,
              metadata: {
                titulo: video.titulo,
                descripcion: video.descripcion
              }
            });
          }
        }
      }
      setFormData(prev => ({ ...prev, step4: data }));
      setCurrentStep(5);
    } catch (error) {
      console.error('Error subiendo videos:', error);
    }
  };

  const handleDeleteVideo = (videoId) => setABorrar({ tipo: 'video', id: videoId });

  // Step 5: Características y plantilla
  const handleFinalSubmit = async (data) => {
    try {
      // Asignar características
      if (data.caracteristicasIds) {
        await assignCaracteristicas.mutateAsync({
          vehiculoId: id,
          caracteristicasIds: data.caracteristicasIds
        });
      }

      // Actualizar plantilla
      if (data.plantilla) {
        await updateVehiculoPartial.mutateAsync({
          id,
          data: { plantilla: data.plantilla }
        });
      }

      toast.success('¡Vehículo actualizado exitosamente!');
      navigate('/admin/vehiculos');
    } catch (error) {
      console.error('Error finalizando:', error);
      toast.error('Error al actualizar el vehículo');
    }
  };

  // Navigation
  const handleBack = () => setCurrentStep(prev => Math.max(1, prev - 1));

  const handleCancel = () => setSalir(true);

  const isSubmitting = 
    updateVehiculo.isPending || 
    updateVehiculoPartial.isPending ||
    assignColores.isPending ||
    addImages.isPending || 
    addVideo.isPending || 
    deleteImage.isPending ||
    deleteVideo.isPending ||
    assignCaracteristicas.isPending;

  if (isLoading) {
    return <div className="space-y-5"><div className="h-14 w-72 animate-pulse rounded-[20px] bg-white" /><div className="h-96 animate-pulse rounded-[28px] bg-white" /></div>;
  }

  if (!vehiculo) {
    return <Vacio icono={Car} titulo="No encontramos ese vehículo" texto="Puede que lo hayan borrado." accion={<BotonEnlace to="/admin/vehiculos" estilo="oscuro">Volver a vehículos</BotonEnlace>} />;
  }

  // Preparar colores existentes
  const existingColores = vehiculo.colores || [];

  return (
    <Escena
      titulo={`${vehiculo.marca?.nombre || ''} ${vehiculo.modelo}`.trim()}
      subtitulo={[vehiculo.version, vehiculo.año].filter(Boolean).join(' · ')}
      icono={Car}
      arriba={<Volver onClick={handleCancel}>Vehículos</Volver>}
      acciones={(
        <a href={`/vehiculo/${vehiculo.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-slate-800 ring-1 ring-slate-200 transition-all hover:shadow-md hover:ring-slate-300">
          <ExternalLink size={17} aria-hidden="true" /> Ver en la web
        </a>
      )}
    >
      <Pasos pasos={STEPS} actual={currentStep} alElegir={handleStepClick} />

      {/* Form Steps */}
      {currentStep === 1 && (
        <Step1Info
          data={formData.step1}
          onNext={handleStep1Next}
          onCancel={handleCancel}
          isSubmitting={updateVehiculo.isPending}
          submitLabel="Guardar y seguir"
        />
      )}

      {currentStep === 2 && (
        <Step2Colores
          data={formData.step2}
          onNext={handleStep2Next}
          onBack={handleBack}
          existingColores={existingColores}
          isSubmitting={assignColores.isPending}
        />
      )}

      {currentStep === 3 && (
        <Step3Images
          data={formData.step3}
          onNext={handleStep3Next}
          onBack={handleBack}
          selectedColores={existingColores}
          existingImages={vehiculo.imagenes || []}
          onDeleteExisting={handleDeleteImage}
          isSubmitting={addImages.isPending}
        />
      )}

      {currentStep === 4 && (
        <Step4Videos
          data={formData.step4}
          onNext={handleStep4Next}
          onBack={handleBack}
          existingVideos={vehiculo.videos || []}
          onDeleteExisting={handleDeleteVideo}
          isSubmitting={addVideo.isPending}
        />
      )}

      {currentStep === 5 && (
        <Step5Final
          data={formData.step5}
          onSubmit={handleFinalSubmit}
          onBack={handleBack}
          existingCaracteristicas={vehiculo.caracteristicas || []}
          currentPlantilla={vehiculo.plantilla}
          isSubmitting={isSubmitting}
          submitLabel="Guardar cambios"
        />
      )}
      <Ventana abierta={salir} cerrar={() => setSalir(false)} titulo="¿Salir de la edición?" icono={LogOut} tono="mal">
        <Aviso tono="mal">Los pasos que ya guardaste quedan guardados. Lo que cambiaste en este paso y no guardaste, se pierde.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setSalir(false)}>Seguir editando</Boton>
          <Boton estilo="peligro" onClick={() => navigate('/admin/vehiculos')}>Salir</Boton>
        </div>
      </Ventana>

      <Ventana abierta={!!aBorrar} cerrar={() => setABorrar(null)} titulo={aBorrar?.tipo === 'video' ? '¿Borrar este video?' : '¿Borrar esta foto?'} icono={Trash2} tono="mal">
        <Aviso tono="mal" icono={AlertTriangle}>Se borra de la web y de la nube. No se puede deshacer.</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setABorrar(null)}>Volver</Boton>
          <Boton estilo="peligro" icono={Trash2} onClick={confirmarBorrado} disabled={deleteImage.isPending || deleteVideo.isPending} cargando={deleteImage.isPending || deleteVideo.isPending}>Sí, borrar</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default VehiculoEdit;