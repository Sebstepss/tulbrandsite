'use client';

import { useState, useEffect } from 'react';
import {
  MagnifyingGlassIcon,
  PhotoIcon,
  XMarkIcon,
  ArrowPathIcon,
  CheckIcon
} from '@heroicons/react/24/outline';
import Image from 'next/image';

interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  alt: string;
}

interface PexelsImageSelectorProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (imageUrl: string, photographer: string, photographerUrl: string, photoId?: number) => void;
  initialQuery?: string;
  enableDownload?: boolean;
}

export default function PexelsImageSelector({
  isOpen,
  onClose,
  onSelect,
  initialQuery = '',
  enableDownload = false
}: PexelsImageSelectorProps) {
  const [photos, setPhotos] = useState<PexelsPhoto[]>([]);
  const [loading, setLoading] = useState(false);
  const [query, setQuery] = useState(initialQuery);
  const [page, setPage] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [selectedPhoto, setSelectedPhoto] = useState<PexelsPhoto | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen && initialQuery) {
      setQuery(initialQuery);
      searchImages(initialQuery, 1);
    }
  }, [isOpen, initialQuery]);

  const searchImages = async (searchQuery: string, pageNum: number = 1) => {
    if (!searchQuery.trim()) return;

    setLoading(true);
    setError('');

    try {
      const response = await fetch(
        `/api/admin/pexels/search?query=${encodeURIComponent(searchQuery)}&page=${pageNum}&per_page=15`
      );

      if (!response.ok) {
        throw new Error('Error al buscar imágenes');
      }

      const data = await response.json();

      if (pageNum === 1) {
        setPhotos(data.data.photos);
      } else {
        setPhotos(prev => [...prev, ...data.data.photos]);
      }

      setTotalResults(data.data.total_results);
      setPage(pageNum);

    } catch (error) {
      console.error('Error searching images:', error);
      setError('Error al buscar imágenes. Verifica la configuración de Pexels.');
      setPhotos([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      setPhotos([]);
      setPage(1);
      searchImages(query, 1);
    }
  };

  const loadMore = () => {
    const nextPage = page + 1;
    searchImages(query, nextPage);
  };

  const handleSelectImage = async () => {
    if (!selectedPhoto) return;

    try {
      let imageUrl = selectedPhoto.src.large;

      // If download is enabled, download the image to local storage
      if (enableDownload) {
        const downloadResponse = await fetch('/api/admin/pexels/download', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            imageUrl: selectedPhoto.src.large,
            photographer: selectedPhoto.photographer,
            photoId: selectedPhoto.id,
            photographerUrl: selectedPhoto.photographer_url
          }),
        });

        if (downloadResponse.ok) {
          const downloadResult = await downloadResponse.json();
          if (downloadResult.success) {
            imageUrl = downloadResult.localUrl;
            console.log(downloadResult.cached ? 'Using cached image:' : 'Downloaded image:', imageUrl);
          }
        } else {
          console.warn('Failed to download image, using original URL');
        }
      }

      onSelect(
        imageUrl,
        selectedPhoto.photographer,
        selectedPhoto.photographer_url,
        selectedPhoto.id
      );
      onClose();
    } catch (error) {
      console.error('Error handling image selection:', error);
      // Fallback to original URL
      onSelect(
        selectedPhoto.src.large,
        selectedPhoto.photographer,
        selectedPhoto.photographer_url,
        selectedPhoto.id
      );
      onClose();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-hidden mx-4">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <PhotoIcon className="w-6 h-6 text-orange-500 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Seleccionar Imagen de Pexels</h2>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Search */}
        <div className="p-6 border-b border-gray-200">
          <form onSubmit={handleSearch} className="flex space-x-4">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar imágenes (ej: tecnología, diseño web, programación...)"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent"
              />
            </div>
            <button
              type="submit"
              disabled={loading || !query.trim()}
              className="px-6 py-3 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {loading ? (
                <ArrowPathIcon className="w-5 h-5 animate-spin" />
              ) : (
                'Buscar'
              )}
            </button>
          </form>

          {error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">
              {error}
            </div>
          )}

          {totalResults > 0 && (
            <div className="mt-4 text-sm text-gray-600">
              Se encontraron {totalResults.toLocaleString()} imágenes para "{query}"
            </div>
          )}
        </div>

        {/* Content */}
        <div className="flex min-h-96 max-h-[60vh]">
          {/* Images Grid */}
          <div className="flex-1 p-6 overflow-y-auto">
            {photos.length > 0 ? (
              <>
                <div className="grid grid-cols-3 gap-4 mb-6">
                  {photos.map((photo) => (
                    <div
                      key={photo.id}
                      onClick={() => setSelectedPhoto(photo)}
                      className={`relative aspect-square cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                        selectedPhoto?.id === photo.id
                          ? 'border-orange-500 ring-2 ring-orange-200'
                          : 'border-transparent hover:border-gray-300'
                      }`}
                    >
                      <Image
                        src={photo.src.medium}
                        alt={photo.alt}
                        fill
                        className="object-cover"
                        sizes="(max-width: 768px) 100vw, 33vw"
                      />
                      {selectedPhoto?.id === photo.id && (
                        <div className="absolute inset-0 bg-orange-500 bg-opacity-20 flex items-center justify-center">
                          <CheckIcon className="w-8 h-8 text-orange-600" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black to-transparent p-2">
                        <p className="text-white text-xs truncate">
                          Por {photo.photographer}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Load More */}
                {photos.length < totalResults && (
                  <div className="text-center">
                    <button
                      onClick={loadMore}
                      disabled={loading}
                      className="px-6 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 disabled:opacity-50 transition-colors"
                    >
                      {loading ? (
                        <>
                          <ArrowPathIcon className="w-4 h-4 animate-spin inline mr-2" />
                          Cargando...
                        </>
                      ) : (
                        'Cargar más imágenes'
                      )}
                    </button>
                  </div>
                )}
              </>
            ) : !loading && query && (
              <div className="text-center py-12">
                <PhotoIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No se encontraron imágenes</p>
                <p className="text-gray-400 text-sm">Prueba con términos diferentes</p>
              </div>
            )}

            {!query && !loading && (
              <div className="text-center py-12">
                <MagnifyingGlassIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Busca imágenes profesionales</p>
                <p className="text-gray-400 text-sm">Introduce términos relacionados con tu artículo</p>
              </div>
            )}
          </div>

          {/* Preview Panel - Always visible */}
          <div className="w-80 border-l border-gray-200 p-6">
            <h3 className="font-semibold text-gray-900 mb-4">Vista Previa</h3>

            {selectedPhoto ? (
              <>
                <div className="relative aspect-video mb-4 rounded-lg overflow-hidden bg-gray-100">
                  <Image
                    src={selectedPhoto.src.large}
                    alt={selectedPhoto.alt}
                    fill
                    className="object-cover"
                    sizes="320px"
                  />
                </div>

                <div className="space-y-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-700">Dimensiones:</span>
                    <p className="text-gray-600">{selectedPhoto.width} × {selectedPhoto.height} px</p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Fotógrafo:</span>
                    <p className="text-gray-600">{selectedPhoto.photographer}</p>
                  </div>

                  <div>
                    <span className="font-medium text-gray-700">Descripción:</span>
                    <p className="text-gray-600">{selectedPhoto.alt || 'Sin descripción'}</p>
                  </div>
                </div>

                <div className="mt-6 space-y-3">
                  <button
                    onClick={handleSelectImage}
                    className="w-full px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors font-medium"
                  >
                    Usar esta imagen
                  </button>

                  <a
                    href={selectedPhoto.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="block w-full px-4 py-2 text-center border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Ver en Pexels
                  </a>
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <PhotoIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500 font-medium">Selecciona una imagen</p>
                <p className="text-gray-400 text-sm">Haz clic en una imagen del grid para verla aquí</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}