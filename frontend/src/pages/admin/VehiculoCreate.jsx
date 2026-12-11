// /src/pages/admin/VehiculoCreate.jsx

import React, { useState } from 'react';
import { Car, LogOut } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { 
  useCreateVehiculo, 
  useAddImages, 
  useAddVideo,
  useAssignCaracteristicas,
  useUpdateVehiculoPartial
} from '../../hooks/useVehiculos';
import { useAssignColoresVehiculo } from '../../hooks/useColores';
import { Pasos } from '../../components/admin/VehiculoForm/Pasos';
import { Escena, Volver, Ventana, Aviso, Boton } from '../../components/bento';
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

const VehiculoCreate = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({});
  const [createdVehiculoId, setCreatedVehiculoId] = useState(null);
  const [assignedColores, setAssignedColores] = useState([]);
  const [salir, setSalir] = useState(false);

  // Mutations
  const createVehiculo = useCreateVehiculo();
  const updateVehiculo = useUpdateVehiculoPartial();
  const assignColores = useAssignColoresVehiculo();
  const addImages = useAddImages();
  const addVideo = useAddVideo();
  const assignCaracteristicas = useAssignCaracteristicas();

  // Navegación por StepIndicator - solo permitir steps 2-5 después del Step 1
  const handleStepClick = (stepNumber) => {
    // Solo permitir si ya se creó el vehículo (después del step 1)
    if (!createdVehiculoId) return;
    // No permitir volver al step 1 (crearía otro vehículo)
    if (stepNumber === 1) return;
    setCurrentStep(stepNumber);
  };

  // Step 1: Crear vehículo con info básica
  const handleStep1Next = async (data) => {
    try {
      const response = await createVehiculo.mutateAsync({
        ...data,
        plantilla: 1 // Valor por defecto
      });
      setCreatedVehiculoId(response.vehiculo.id);
      setFormData(prev => ({ ...prev, step1: data }));
      setCurrentStep(2);
    } catch (error) {
      console.error('Error creando vehículo:', error);
      let message = error.response?.data?.error || 'Error al crear el vehículo';
      if (message.toLowerCase().includes('slug')) {
        message = 'Ya existe un vehículo con este mismo nombre y versión. Por favor, cámbialos un poco para que el enlace sea único.';
      }
      toast.error(message);
    }
  };

  // Step 2: Asignar colores
  const handleStep2Next = async (data) => {
    try {
      if (data.colorIds?.length > 0 && createdVehiculoId) {
        const response = await assignColores.mutateAsync({
          vehiculoId: createdVehiculoId,
          colorIds: data.colorIds
        });
        // Guardar los colores asignados con sus colorVehiculoId
        setAssignedColores(response.colores || []);
      }
      setFormData(prev => ({ ...prev, step2: data }));
      setCurrentStep(3);
    } catch (error) {
      console.error('Error asignando colores:', error);
    }
  };

  // Comprimir imagen usando Canvas antes de subir (evita el límite de 10MB de Cloudinary)
  const compressImage = (file, maxSizeMB = 7) => {
    return new Promise((resolve) => {
      const maxBytes = maxSizeMB * 1024 * 1024;
      if (file.size <= maxBytes) { resolve(file); return; }
      const img = new Image();
      const url = URL.createObjectURL(file);
      img.onload = () => {
        URL.revokeObjectURL(url);
        const canvas = document.createElement('canvas');
        let { width, height } = img;
        const maxDim = 2560;
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        canvas.width = width;
        canvas.height = height;
        canvas.getContext('2d').drawImage(img, 0, 0, width, height);
        const tryCompress = (quality) => {
          canvas.toBlob((blob) => {
            if (!blob) { resolve(file); return; }
            if (blob.size <= maxBytes || quality <= 0.3) {
              resolve(new File([blob], file.name, { type: 'image/jpeg', lastModified: Date.now() }));
            } else {
              tryCompress(quality - 0.1);
            }
          }, 'image/jpeg', quality);
        };
        tryCompress(0.85);
      };
      img.onerror = () => { URL.revokeObjectURL(url); resolve(file); };
      img.src = url;
    });
  };

  // Step 3: Subir imágenes
  const handleStep3Next = async (data) => {
    try {
      if (data.images?.length > 0 && createdVehiculoId) {
        const imagesByColor = data.images.reduce((acc, img) => {
          const key = img.colorVehiculoId || 'generic';
          if (!acc[key]) acc[key] = [];
          acc[key].push(img);
          return acc;
        }, {});

        for (const [colorKey, images] of Object.entries(imagesByColor)) {
          // Comprimir cada imagen antes de subir
          const compressedFiles = await Promise.all(
            images.map(img => compressImage(img.file))
          );
          const options = {
            esPrincipal: images.some(img => img.esPrincipal),
            orden: 0
          };
          if (colorKey !== 'generic') {
            options.colorVehiculoId = colorKey;
          }
          await addImages.mutateAsync({
            vehiculoId: createdVehiculoId,
            images: compressedFiles,
            options
          });
        }
      }
      setFormData(prev => ({ ...prev, step3: data }));
      setCurrentStep(4);
    } catch (error) {
      console.error('Error subiendo imágenes:', error);
      toast.error('Error al subir las imágenes. Intenta con fotos más pequeñas.');
    }
  };

  // Step 4: Subir videos
  const handleStep4Next = async (data) => {
    try {
      if (data.videos?.length > 0 && createdVehiculoId) {
        for (const video of data.videos) {
          if (video.status === 'pending') {
            await addVideo.mutateAsync({
              vehiculoId: createdVehiculoId,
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

  // Step 5: Características y plantilla
  const handleFinalSubmit = async (data) => {
    try {
      // Asignar características
      if (data.caracteristicasIds?.length > 0 && createdVehiculoId) {
        await assignCaracteristicas.mutateAsync({
          vehiculoId: createdVehiculoId,
          caracteristicasIds: data.caracteristicasIds
        });
      }

      // Actualizar plantilla
      if (data.plantilla && createdVehiculoId) {
        await updateVehiculo.mutateAsync({
          id: createdVehiculoId,
          data: { plantilla: data.plantilla }
        });
      }

      toast.success('¡Vehículo creado exitosamente!');
      navigate('/admin/vehiculos');
    } catch (error) {
      console.error('Error finalizando:', error);
      toast.error('Error al guardar el vehículo');
    }
  };

  // Navigation
  const handleBack = () => setCurrentStep(prev => Math.max(1, prev - 1));

  const handleCancel = () => setSalir(true);

  const isSubmitting = 
    createVehiculo.isPending || 
    assignColores.isPending ||
    addImages.isPending || 
    addVideo.isPending || 
    assignCaracteristicas.isPending ||
    updateVehiculo.isPending;

  return (
    <Escena
      titulo="Nuevo vehículo"
      subtitulo={createdVehiculoId ? 'Ya está guardado como borrador: completá los pasos que faltan' : 'Cinco pasos: datos, colores, fotos, videos y equipamiento'}
      icono={Car}
      arriba={<Volver onClick={handleCancel}>Vehículos</Volver>}
    >
      <Pasos pasos={STEPS} actual={currentStep} alElegir={createdVehiculoId ? handleStepClick : undefined} bloqueados={[1]} />

      {/* Form Steps */}
      {currentStep === 1 && (
        <Step1Info
          data={formData.step1}
          onNext={handleStep1Next}
          onCancel={handleCancel}
          isSubmitting={createVehiculo.isPending}
        />
      )}

      {currentStep === 2 && (
        <Step2Colores
          data={formData.step2}
          onNext={handleStep2Next}
          onBack={handleBack}
          isSubmitting={assignColores.isPending}
          showBack={false}
        />
      )}

      {currentStep === 3 && (
        <Step3Images
          data={formData.step3}
          onNext={handleStep3Next}
          onBack={handleBack}
          selectedColores={assignedColores}
          isSubmitting={addImages.isPending}
        />
      )}

      {currentStep === 4 && (
        <Step4Videos
          data={formData.step4}
          onNext={handleStep4Next}
          onBack={handleBack}
          isSubmitting={addVideo.isPending}
        />
      )}

      {currentStep === 5 && (
        <Step5Final
          data={formData.step5}
          onSubmit={handleFinalSubmit}
          onBack={handleBack}
          isSubmitting={isSubmitting}
        />
      )}
      <Ventana abierta={salir} cerrar={() => setSalir(false)} titulo="¿Salir sin terminar?" icono={LogOut} tono="mal">
        <Aviso tono="mal">{createdVehiculoId
          ? 'El vehículo ya quedó guardado con lo que cargaste hasta acá; lo podés terminar después desde Editar.'
          : 'Se pierde lo que escribiste en este paso.'}</Aviso>
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Boton onClick={() => setSalir(false)}>Seguir cargando</Boton>
          <Boton estilo="peligro" onClick={() => navigate('/admin/vehiculos')}>Salir</Boton>
        </div>
      </Ventana>
    </Escena>
  );
};

export default VehiculoCreate;