'use client';

import { useState, useEffect } from 'react';
import {
  PhotoIcon,
  CloudArrowUpIcon,
  GlobeAltIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';
import MediaManager from './MediaManager';

interface MediaSelectorProps {
  onSelect: (imageUrl: string, fileName: string) => void;
  currentImage?: string;
  placeholder?: string;
  allowedTypes?: string[];
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  initialPexelsQuery?: string;
  showPexels?: boolean;
}

export default function MediaSelector({
  onSelect,
  currentImage,
  placeholder = "Seleccionar imagen",
  allowedTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
  className = "",
  size = 'md',
  initialPexelsQuery = '',
  showPexels = true
}: MediaSelectorProps) {
  const [showMediaManager, setShowMediaManager] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [aiSettings, setAiSettings] = useState<any>(null);

  useEffect(() => {
    fetchAISettings();
  }, []);

  const fetchAISettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/ai');
      if (response.ok) {
        const data = await response.json();
        setAiSettings(data.settings);
      }
    } catch (error) {
      console.error('Error fetching AI settings:', error);
    }
  };

  const handleSelect = (imageUrl: string, fileName: string) => {
    onSelect(imageUrl, fileName);
    setShowMediaManager(false);
    setShowDropdown(false);
  };

  const sizeClasses = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-sm',
    lg: 'px-6 py-4 text-base'
  };

  const iconSizeClasses = {
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6'
  };

  return (
    <>
      {/* Current Image Preview */}
      {currentImage && (
        <div className="mb-3">
          <div className="relative aspect-video w-full max-w-xs rounded-lg overflow-hidden bg-gray-100">
            <img
              src={currentImage}
              alt="Current selection"
              className="w-full h-full object-cover"
            />
          </div>
        </div>
      )}

      {/* Selector Buttons */}
      <div className="relative">
        {/* Main Button */}
        <button
          type="button"
          onClick={() => setShowDropdown(!showDropdown)}
          className={`
            ${sizeClasses[size]}
            ${className}
            w-full flex items-center justify-between
            border-2 border-dashed border-gray-300 rounded-lg
            hover:border-blue-400 hover:bg-blue-50
            transition-colors group
            text-gray-600 hover:text-blue-600
          `}
        >
          <div className="flex items-center">
            <PhotoIcon className={`${iconSizeClasses[size]} mr-2`} />
            <span>{currentImage ? 'Cambiar imagen' : placeholder}</span>
          </div>
          <ChevronDownIcon className={`${iconSizeClasses[size]} transition-transform ${
            showDropdown ? 'rotate-180' : ''
          }`} />
        </button>

        {/* Dropdown Options */}
        {showDropdown && (
          <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-gray-200 rounded-lg shadow-lg z-10">
            <div className="p-2 space-y-1">
              {/* Local Files */}
              <button
                type="button"
                onClick={() => {
                  setShowMediaManager(true);
                  setShowDropdown(false);
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                <PhotoIcon className="w-4 h-4 mr-2 text-blue-500" />
                Explorar Archivos
              </button>

              {/* Upload */}
              <button
                type="button"
                onClick={() => {
                  // This would integrate with upload functionality
                  alert('Función de subida - integrar con componente de upload');
                  setShowDropdown(false);
                }}
                className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
              >
                <CloudArrowUpIcon className="w-4 h-4 mr-2 text-green-500" />
                Subir Archivo
              </button>

              {/* Pexels */}
              {showPexels && aiSettings?.pexelsApiKey && (
                <button
                  type="button"
                  onClick={() => {
                    setShowMediaManager(true);
                    setShowDropdown(false);
                  }}
                  className="w-full flex items-center px-3 py-2 text-sm text-gray-700 hover:bg-gray-100 rounded transition-colors"
                >
                  <GlobeAltIcon className="w-4 h-4 mr-2 text-orange-500" />
                  Buscar en Pexels
                </button>
              )}

              {/* No Pexels configured */}
              {showPexels && !aiSettings?.pexelsApiKey && (
                <div className="px-3 py-2 text-xs text-gray-500 border-t border-gray-100">
                  Configura Pexels API en Configuración para más opciones
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Click outside to close dropdown */}
      {showDropdown && (
        <div
          className="fixed inset-0 z-5"
          onClick={() => setShowDropdown(false)}
        />
      )}

      {/* Media Manager Modal */}
      <MediaManager
        isOpen={showMediaManager}
        onClose={() => setShowMediaManager(false)}
        onSelect={handleSelect}
        allowedTypes={allowedTypes}
        showPexels={showPexels}
        initialPexelsQuery={initialPexelsQuery}
      />
    </>
  );
}