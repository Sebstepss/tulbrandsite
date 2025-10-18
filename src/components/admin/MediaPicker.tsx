'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import {
  XMarkIcon,
  PhotoIcon,
  FolderIcon,
  ArrowUpIcon,
  MagnifyingGlassIcon,
  CheckIcon,
  CloudArrowUpIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import PexelsImageSelector from './PexelsImageSelector';

interface FileItem {
  name: string;
  type: 'file' | 'folder';
  size?: number;
  lastModified?: Date;
  extension?: string;
  path: string;
  url?: string;
}

interface MediaPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (fileUrl: string, fileName: string) => void;
  title?: string;
  allowedTypes?: string[];
  multiple?: boolean;
  embedded?: boolean; // New prop for embedded mode (without modal wrapper)
}

export default function MediaPicker({
  isOpen,
  onClose,
  onSelect,
  title = "Seleccionar Archivo",
  allowedTypes = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'],
  multiple = false,
  embedded = false
}: MediaPickerProps) {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState('');
  const [pathHistory, setPathHistory] = useState<string[]>(['']);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedFiles, setSelectedFiles] = useState<FileItem[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [activeTab, setActiveTab] = useState<'local' | 'pexels'>('local');
  const [pexelsImages, setPexelsImages] = useState<any[]>([]);
  const [showPexelsSearch, setShowPexelsSearch] = useState(false);
  const [aiSettings, setAiSettings] = useState<any>(null);

  useEffect(() => {
    if (isOpen) {
      fetchFiles();
      fetchAISettings();
      if (activeTab === 'pexels') {
        fetchPexelsImages();
      }
    }
  }, [isOpen, currentPath, searchQuery, activeTab]);

  const fetchFiles = async () => {
    if (activeTab !== 'local') return;

    try {
      setLoading(true);
      const params = new URLSearchParams({
        path: currentPath,
        ...(searchQuery && { search: searchQuery })
      });

      const response = await fetch(`/api/admin/media?${params}`);
      if (response.ok) {
        const data = await response.json();
        // Filter by allowed types if it's a file
        const filteredFiles = (data.items || []).filter((file: FileItem) => {
          if (file.type === 'folder') return true;
          if (!file.extension) return false;
          return allowedTypes.includes(file.extension.toLowerCase());
        });
        setFiles(filteredFiles);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
    } finally {
      setLoading(false);
    }
  };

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

  const fetchPexelsImages = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/pexels/download');
      if (response.ok) {
        const data = await response.json();
        setPexelsImages(data.images || []);
      }
    } catch (error) {
      console.error('Error fetching Pexels images:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleNavigateToFolder = (folderName: string) => {
    const newPath = currentPath ? `${currentPath}/${folderName}` : folderName;
    setCurrentPath(newPath);
    setPathHistory([...pathHistory, newPath]);
  };

  const handleNavigateUp = () => {
    if (pathHistory.length > 1) {
      const newHistory = [...pathHistory];
      newHistory.pop();
      const newPath = newHistory[newHistory.length - 1];
      setCurrentPath(newPath);
      setPathHistory(newHistory);
    }
  };

  const handleFileSelect = (file: FileItem) => {
    if (file.type === 'folder') {
      handleNavigateToFolder(file.name);
      return;
    }

    if (!file.url) return;

    if (multiple) {
      setSelectedFiles(prev => {
        const isSelected = prev.some(f => f.path === file.path);
        if (isSelected) {
          return prev.filter(f => f.path !== file.path);
        } else {
          return [...prev, file];
        }
      });
    } else {
      // Single selection - select immediately
      onSelect(file.url, file.name);
      onClose();
    }
  };

  const handleConfirmSelection = () => {
    if (selectedFiles.length > 0) {
      // For multiple selection, you might want to handle this differently
      // For now, we'll just select the first one
      const firstFile = selectedFiles[0];
      if (firstFile.url) {
        onSelect(firstFile.url, firstFile.name);
      }
      onClose();
    }
  };

  const isFileSelected = (file: FileItem) => {
    return selectedFiles.some(f => f.path === file.path);
  };

  const handlePexelsImageSelect = (image: any) => {
    onSelect(image.localUrl, image.filename);
    onClose();
  };

  const handlePexelsSearchSelect = (imageUrl: string, photographer: string, photographerUrl: string) => {
    onSelect(imageUrl, `pexels-${photographer.replace(/\s+/g, '-').toLowerCase()}.jpg`);
    setShowPexelsSearch(false);
    onClose();
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getFileIcon = (item: FileItem) => {
    if (item.type === 'folder') {
      return <FolderIcon className="w-8 h-8 text-blue-500" />;
    }

    const extension = item.extension?.toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(extension || '')) {
      return <PhotoIcon className="w-8 h-8 text-green-500" />;
    }

    return <PhotoIcon className="w-8 h-8 text-gray-400" />;
  };

  if (!isOpen) return null;

  const content = (
    <>
      {/* Header - Only show in non-embedded mode */}
      {!embedded && (
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{title}</h2>
            <p className="text-sm text-gray-500 mt-1">
              Formatos permitidos: {allowedTypes.join(', ')}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>
      )}

        {/* Tabs */}
        {aiSettings?.pexelsApiKey && (
          <div className="border-b border-gray-200">
            <div className="flex">
              <button
                onClick={() => setActiveTab('local')}
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'local'
                    ? 'border-b-2 border-electric-blue text-electric-blue bg-blue-50'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <FolderIcon className="w-4 h-4 mr-2 inline" />
                Archivos Locales
              </button>
              <button
                onClick={() => setActiveTab('pexels')}
                className={`px-6 py-3 font-medium text-sm ${
                  activeTab === 'pexels'
                    ? 'border-b-2 border-electric-blue text-electric-blue bg-blue-50'
                    : 'text-gray-600 hover:text-gray-800'
                }`}
              >
                <GlobeAltIcon className="w-4 h-4 mr-2 inline" />
                Pexels ({pexelsImages.length})
              </button>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200 bg-gray-50">
          <div className="flex items-center space-x-4">
            {/* Navigation - Only show for local files */}
            {activeTab === 'local' && (
              <div className="flex items-center space-x-2">
                {pathHistory.length > 1 && (
                  <button
                    onClick={handleNavigateUp}
                    className="p-2 text-gray-600 hover:text-gray-800 hover:bg-gray-200 rounded-lg transition-colors"
                    title="Subir nivel"
                  >
                    <ArrowUpIcon className="w-4 h-4" />
                  </button>
                )}
                <span className="text-sm text-gray-600">
                  /{currentPath || 'uploads'}
                </span>
              </div>
            )}

            {/* Pexels info */}
            {activeTab === 'pexels' && (
              <div className="text-sm text-gray-600">
                {pexelsImages.length} imágenes descargadas de Pexels
              </div>
            )}
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder={activeTab === 'local' ? "Buscar archivos..." : "Buscar en Pexels..."}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue text-sm"
              />
            </div>

            {/* Actions */}
            {activeTab === 'local' ? (
              <button
                onClick={() => {
                  alert('Upload functionality - integrate with MediaUpload component');
                }}
                className="inline-flex items-center px-3 py-2 bg-electric-blue text-white rounded-lg hover:bg-blue-600 transition-colors text-sm"
              >
                <CloudArrowUpIcon className="w-4 h-4 mr-2" />
                Subir
              </button>
            ) : (
              <button
                onClick={() => setShowPexelsSearch(true)}
                className="inline-flex items-center px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-sm"
              >
                <GlobeAltIcon className="w-4 h-4 mr-2" />
                Buscar en Pexels
              </button>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-4">
          {loading ? (
            <div className="flex items-center justify-center h-40">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-electric-blue"></div>
            </div>
          ) : activeTab === 'local' ? (
            files.length === 0 ? (
              <div className="text-center py-12">
                <PhotoIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay archivos</h3>
                <p className="text-gray-600">No se encontraron archivos en esta carpeta.</p>
              </div>
            ) : viewMode === 'grid' ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {files.map((file, index) => (
                <div
                  key={index}
                  onClick={() => handleFileSelect(file)}
                  className={`relative cursor-pointer rounded-lg border-2 transition-all hover:shadow-md ${
                    isFileSelected(file)
                      ? 'border-electric-blue bg-blue-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="p-3">
                    {file.type === 'file' && file.url &&
                     ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(file.extension?.toLowerCase() || '') ? (
                      <div className="aspect-square relative mb-2 rounded overflow-hidden bg-gray-100">
                        <Image
                          src={file.url}
                          alt={file.name}
                          fill
                          className="object-cover"
                          sizes="150px"
                        />
                      </div>
                    ) : (
                      <div className="aspect-square flex items-center justify-center bg-gray-100 rounded mb-2">
                        {getFileIcon(file)}
                      </div>
                    )}

                    <div className="text-center">
                      <p className="text-xs font-medium text-gray-900 truncate" title={file.name}>
                        {file.name}
                      </p>
                      {file.size && (
                        <p className="text-xs text-gray-500 mt-1">
                          {formatFileSize(file.size)}
                        </p>
                      )}
                    </div>

                    {/* Selection indicator */}
                    {multiple && isFileSelected(file) && (
                      <div className="absolute top-2 right-2 w-6 h-6 bg-electric-blue rounded-full flex items-center justify-center">
                        <CheckIcon className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="space-y-2">
              {files.map((file, index) => (
                <div
                  key={index}
                  onClick={() => handleFileSelect(file)}
                  className={`flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                    isFileSelected(file)
                      ? 'bg-blue-50 border border-electric-blue'
                      : 'hover:bg-gray-50 border border-transparent'
                  }`}
                >
                  <div className="flex-shrink-0 mr-3">
                    {getFileIcon(file)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 truncate">{file.name}</p>
                    {file.size && (
                      <p className="text-sm text-gray-500">{formatFileSize(file.size)}</p>
                    )}
                  </div>
                  {multiple && isFileSelected(file) && (
                    <div className="flex-shrink-0 ml-3">
                      <div className="w-6 h-6 bg-electric-blue rounded-full flex items-center justify-center">
                        <CheckIcon className="w-4 h-4 text-white" />
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
          ) : (
            // Pexels Images Tab
            pexelsImages.length === 0 ? (
              <div className="text-center py-12">
                <GlobeAltIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No hay imágenes de Pexels</h3>
                <p className="text-gray-600">
                  No tienes imágenes descargadas de Pexels. Usa "Buscar en Pexels" para agregar imágenes.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
                {pexelsImages
                  .filter(image => !searchQuery ||
                    image.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
                    image.photographer.toLowerCase().includes(searchQuery.toLowerCase())
                  )
                  .map((image, index) => (
                  <div
                    key={index}
                    onClick={() => handlePexelsImageSelect(image)}
                    className="relative cursor-pointer rounded-lg border-2 border-gray-200 hover:border-gray-300 transition-all hover:shadow-md"
                  >
                    <div className="p-3">
                      <div className="aspect-square relative mb-2 rounded overflow-hidden bg-gray-100">
                        <Image
                          src={image.localUrl}
                          alt={`Foto por ${image.photographer}`}
                          fill
                          className="object-cover"
                          sizes="150px"
                        />
                      </div>

                      <div className="text-center">
                        <p className="text-xs font-medium text-gray-900 truncate" title={image.filename}>
                          {image.filename}
                        </p>
                        <p className="text-xs text-gray-500 mt-1">
                          Por {image.photographer}
                        </p>
                        <p className="text-xs text-gray-400">
                          {formatFileSize(image.size)}
                        </p>
                      </div>

                      {/* Pexels indicator */}
                      <div className="absolute top-2 right-2">
                        <div className="bg-green-500 text-white text-xs px-1.5 py-0.5 rounded text-center font-medium">
                          P
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )
          )}
        </div>

        {/* Footer */}
        {multiple && (
          <div className="border-t border-gray-200 p-4 bg-gray-50">
            <div className="flex items-center justify-between">
              <p className="text-sm text-gray-600">
                {selectedFiles.length} archivo(s) seleccionado(s)
              </p>
              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleConfirmSelection}
                  disabled={selectedFiles.length === 0}
                  className="px-4 py-2 bg-electric-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Seleccionar
                </button>
              </div>
            </div>
          </div>
        )}

      {/* Pexels Search Modal */}
      <PexelsImageSelector
        isOpen={showPexelsSearch}
        onClose={() => setShowPexelsSearch(false)}
        onSelect={handlePexelsSearchSelect}
        enableDownload={aiSettings?.downloadPexelsImages}
      />
    </>
  );

  // Return with or without modal wrapper based on embedded prop
  if (embedded) {
    return (
      <div className="h-full flex flex-col">
        {content}
      </div>
    );
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {content}
      </div>
    </div>
  );
}