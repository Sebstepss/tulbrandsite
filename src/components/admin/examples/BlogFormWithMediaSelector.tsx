'use client';

// Ejemplo de cómo usar el MediaSelector en lugar de múltiples botones y modales

import { useState } from 'react';
import { PhotoIcon } from '@heroicons/react/24/outline';
import MediaSelector from '../MediaSelector';

interface ExampleBlogFormProps {
  onSubmit: (data: any) => void;
}

export default function BlogFormWithMediaSelector({ onSubmit }: ExampleBlogFormProps) {
  const [formData, setFormData] = useState({
    title: '',
    image: '',
    content: ''
  });

  const handleImageSelect = (imageUrl: string, fileName: string) => {
    setFormData(prev => ({ ...prev, image: imageUrl }));
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="xl:col-span-2">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <div className="space-y-6">
              {/* Title */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Título del Post *
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData(prev => ({ ...prev, title: e.target.value }))}
                  className="w-full px-4 py-3 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Escribe un título irresistible..."
                />
              </div>

              {/* Content */}
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Contenido
                </label>
                <textarea
                  value={formData.content}
                  onChange={(e) => setFormData(prev => ({ ...prev, content: e.target.value }))}
                  rows={10}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Escribe el contenido del post..."
                />
              </div>
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="xl:col-span-1">
          {/* Featured Image - VERSIÓN SIMPLIFICADA CON MEDIASELECTOR */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <PhotoIcon className="w-5 h-5 mr-2" />
              Imagen Destacada
            </h3>

            {/* ESTO REEMPLAZA TODOS LOS BOTONES Y MODALES INDIVIDUALES */}
            <MediaSelector
              onSelect={handleImageSelect}
              currentImage={formData.image}
              placeholder="Seleccionar imagen destacada"
              allowedTypes={['.jpg', '.jpeg', '.png', '.gif', '.webp']}
              initialPexelsQuery={formData.title}
              showPexels={true}
            />

            {/* Descripción de lo que reemplaza */}
            <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg">
              <h4 className="text-sm font-medium text-green-800 mb-1">
                ✅ MediaSelector reemplaza:
              </h4>
              <ul className="text-xs text-green-700 space-y-1">
                <li>• Botones "Subir Archivo" y "Pexels"</li>
                <li>• Modales MediaPicker individuales</li>
                <li>• Modal PexelsImageSelector separado</li>
                <li>• Estados showImagePicker, showPexelsSelector</li>
                <li>• Funciones handleOpenImagePicker, openPexelsSelector</li>
              </ul>
            </div>
          </div>

          {/* Actions */}
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mt-6">
            <button
              onClick={() => onSubmit(formData)}
              className="w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
            >
              Guardar Post
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

/*
COMPARACIÓN DEL CÓDIGO:

=== ANTES (Método actual) ===
- 3 estados: showImagePicker, showPexelsSelector, imagePickerTarget
- 3 componentes modales: MediaPicker, PexelsImageSelector, AIContentGenerator
- 2+ botones para cada imagen: "Subir Archivo", "Pexels"
- Funciones handleOpenImagePicker, openPexelsSelector, handlePexelsImageSelect
- Lógica de manejo de targets ('featured' | 'content')

=== DESPUÉS (Con MediaSelector) ===
- 0 estados adicionales (todo interno en MediaSelector)
- 1 componente: MediaSelector (que integra MediaManager + PexelsImageSelector)
- 1 dropdown con todas las opciones
- 1 función: onSelect
- Configuración automática de Pexels query basada en título

=== VENTAJAS ===
1. 🎯 Código más limpio y mantenible
2. 🚀 Componente reutilizable en cualquier formulario
3. 🎨 UI/UX consistente en toda la aplicación
4. ⚡ Menos estados y lógica en formularios padre
5. 🔧 Configuración automática (API keys, queries, etc.)
6. 📱 Responsive y adaptable a diferentes tamaños
*/