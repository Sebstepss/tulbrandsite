'use client';

import { useState, useEffect } from 'react';
import {
  PhotoIcon,
  FolderIcon,
  CloudArrowUpIcon,
  GlobeAltIcon,
  XMarkIcon,
  MagnifyingGlassIcon,
  Cog6ToothIcon
} from '@heroicons/react/24/outline';
import MediaPicker from './MediaPicker';
import PexelsImageSelector from './PexelsImageSelector';

interface MediaManagerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (imageUrl: string, fileName: string) => void;
  title?: string;
  allowedTypes?: string[];
  showPexels?: boolean;
  initialPexelsQuery?: string;
}

export default function MediaManager({
  isOpen,
  onClose,
  onSelect,
  title = "Gestor de Medios",
  allowedTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
  showPexels = true,
  initialPexelsQuery = ''
}: MediaManagerProps) {
  const [activeView, setActiveView] = useState<'local' | 'pexels' | 'upload'>('local');
  const [showPexelsSearch, setShowPexelsSearch] = useState(false);
  const [aiSettings, setAiSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isOpen) {
      fetchAISettings();
    }
  }, [isOpen]);

  const fetchAISettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/ai');
      if (response.ok) {
        const data = await response.json();
        setAiSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching AI settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handlePexelsSearchSelect = (imageUrl: string, photographer: string, photographerUrl: string) => {
    onSelect(imageUrl, `pexels-${photographer.replace(/\s+/g, '-').toLowerCase()}.jpg`);
    setShowPexelsSearch(false);
    onClose();
  };

  const handleLocalSelect = (imageUrl: string, fileName: string) => {
    onSelect(imageUrl, fileName);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
          {/* Header */}
          <div className="flex items-center justify-between p-6 border-b border-gray-200">
            <div>
              <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
              <p className="text-sm text-gray-500 mt-1">
                Gestiona tus archivos y encuentra imágenes profesionales
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>
          </div>

          {/* Quick Actions */}
          <div className="border-b border-gray-200 bg-gray-50 p-4">
            <div className="flex items-center justify-center space-x-4">
              {/* Local Files */}
              <button
                onClick={() => setActiveView('local')}
                className={`flex items-center px-6 py-3 rounded-lg transition-colors ${
                  activeView === 'local'
                    ? 'bg-blue-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <FolderIcon className="w-5 h-5 mr-2" />
                Archivos Locales
              </button>

              {/* Upload */}
              <button
                onClick={() => setActiveView('upload')}
                className={`flex items-center px-6 py-3 rounded-lg transition-colors ${
                  activeView === 'upload'
                    ? 'bg-green-600 text-white'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                <CloudArrowUpIcon className="w-5 h-5 mr-2" />
                Subir Archivo
              </button>

              {/* Pexels */}
              {showPexels && aiSettings?.pexelsApiKey && (
                <button
                  onClick={() => setShowPexelsSearch(true)}
                  className="flex items-center px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
                >
                  <GlobeAltIcon className="w-5 h-5 mr-2" />
                  Buscar en Pexels
                </button>
              )}

              {/* Settings hint */}
              {showPexels && !aiSettings?.pexelsApiKey && !loading && (
                <div className="flex items-center px-4 py-2 bg-yellow-50 border border-yellow-200 rounded-lg">
                  <Cog6ToothIcon className="w-4 h-4 text-yellow-600 mr-2" />
                  <span className="text-sm text-yellow-700">
                    Configura Pexels API en Configuración
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-hidden">
            {activeView === 'upload' ? (
              <div className="h-full flex items-center justify-center p-8">
                <div className="text-center max-w-md">
                  <CloudArrowUpIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                  <h3 className="text-lg font-medium text-gray-900 mb-2">
                    Función de Subida
                  </h3>
                  <p className="text-gray-600 mb-6">
                    Esta función se integrará con el componente de subida de archivos existente.
                  </p>
                  <button
                    onClick={() => setActiveView('local')}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
                  >
                    Ver Archivos Locales
                  </button>
                </div>
              </div>
            ) : (
              <MediaPicker
                isOpen={true}
                onClose={() => {}} // Controlled by parent
                onSelect={handleLocalSelect}
                title=""
                allowedTypes={allowedTypes}
                multiple={false}
                embedded={true} // Use embedded mode
              />
            )}
          </div>

          {/* Footer */}
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex items-center justify-between text-sm text-gray-600">
              <div>
                Formatos permitidos: {allowedTypes.join(', ')}
              </div>
              <div className="flex items-center space-x-4">
                {aiSettings?.pexelsApiKey && (
                  <span className="flex items-center text-green-600">
                    <GlobeAltIcon className="w-4 h-4 mr-1" />
                    Pexels conectado
                  </span>
                )}
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Pexels Search Modal */}
      <PexelsImageSelector
        isOpen={showPexelsSearch}
        onClose={() => setShowPexelsSearch(false)}
        onSelect={handlePexelsSearchSelect}
        initialQuery={initialPexelsQuery}
        enableDownload={aiSettings?.downloadPexelsImages}
      />
    </>
  );
}