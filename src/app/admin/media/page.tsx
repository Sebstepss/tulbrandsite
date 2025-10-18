'use client';

import { useEffect, useState } from 'react';
import {
  CloudArrowUpIcon,
  CloudArrowDownIcon,
  FolderPlusIcon,
  MagnifyingGlassIcon,
  ViewColumnsIcon,
  ListBulletIcon,
  FolderIcon,
  DocumentIcon,
  PhotoIcon,
  VideoCameraIcon,
  DocumentTextIcon,
  PencilIcon,
  TrashIcon,
  EllipsisVerticalIcon,
  ArrowUpIcon,
  DocumentDuplicateIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  GlobeAltIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import MediaUpload from '../../../components/admin/MediaUpload';
import MediaPreview from '../../../components/admin/MediaPreview';
import PexelsImageSelector from '../../../components/admin/PexelsImageSelector';
import { useToast } from '../../../contexts/ToastContext';

interface FileItem {
  name: string;
  type: 'file' | 'folder';
  size?: number;
  lastModified?: Date;
  extension?: string;
  path: string;
  url?: string;
}

export default function MediaManager() {
  const [files, setFiles] = useState<FileItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPath, setCurrentPath] = useState('');
  const [pathHistory, setPathHistory] = useState<string[]>(['']);
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [filterType, setFilterType] = useState('all');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [showUpload, setShowUpload] = useState(false);
  const [showNewFolder, setShowNewFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  const [contextMenu, setContextMenu] = useState<{
    show: boolean;
    x: number;
    y: number;
    item: FileItem | null;
  }>({ show: false, x: 0, y: 0, item: null });
  const [previewFile, setPreviewFile] = useState<FileItem | null>(null);
  const [showRenameDialog, setShowRenameDialog] = useState(false);
  const [renameItem, setRenameItem] = useState<FileItem | null>(null);
  const [newRenameValue, setNewRenameValue] = useState('');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [deleteItem, setDeleteItem] = useState<FileItem | null>(null);
  const [showPexelsSearch, setShowPexelsSearch] = useState(false);
  const [aiSettings, setAiSettings] = useState<any>(null);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const [selectedPexelsImage, setSelectedPexelsImage] = useState<{
    imageUrl: string;
    photographer: string;
    photographerUrl: string;
    photoId: number;
  } | null>(null);
  const [showPexelsOptions, setShowPexelsOptions] = useState(false);
  const [downloadingPexels, setDownloadingPexels] = useState(false);

  const { success, error, warning, info, addToast } = useToast();

  useEffect(() => {
    fetchFiles();
    fetchAISettings();
  }, [currentPath, searchQuery, filterType]);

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
      setLoadingSettings(false);
    }
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      // Solo cerrar si no es un botón de menú contextual
      const target = e.target as HTMLElement;
      if (!target.closest('.context-menu-button') && !target.closest('.context-menu')) {
        setContextMenu({ show: false, x: 0, y: 0, item: null });
      }
    };
    document.addEventListener('click', handleClickOutside);
    return () => document.removeEventListener('click', handleClickOutside);
  }, []);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (currentPath) params.append('folder', currentPath);
      if (searchQuery) params.append('search', searchQuery);
      if (filterType !== 'all') params.append('type', filterType);

      const response = await fetch(`/api/admin/media?${params}`);
      if (response.ok) {
        const data = await response.json();
        setFiles(data.items);
      } else {
        error('Error al cargar archivos', 'No se pudieron cargar los archivos de la carpeta');
      }
    } catch (err) {
      error('Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadComplete = () => {
    fetchFiles();
    setShowUpload(false);
    success('Archivos subidos', 'Los archivos se han subido correctamente');
  };

  const handleCreateFolder = async () => {
    if (!newFolderName.trim()) {
      warning('Nombre requerido', 'Por favor ingresa un nombre para la carpeta');
      return;
    }

    try {
      const response = await fetch('/api/admin/media/folders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newFolderName.trim(),
          parent: currentPath || undefined
        })
      });

      if (response.ok) {
        fetchFiles();
        setShowNewFolder(false);
        setNewFolderName('');
        success('Carpeta creada', `La carpeta "${newFolderName.trim()}" se ha creado correctamente`);
      } else {
        const data = await response.json();
        error('Error al crear carpeta', data.error || 'No se pudo crear la carpeta');
      }
    } catch (err) {
      error('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  const handleNavigate = (path: string) => {
    setCurrentPath(path);
    setPathHistory(prev => [...prev, path]);
    setSearchQuery('');
  };

  const handleGoBack = () => {
    if (pathHistory.length > 1) {
      const newHistory = [...pathHistory];
      newHistory.pop();
      const previousPath = newHistory[newHistory.length - 1];
      setCurrentPath(previousPath);
      setPathHistory(newHistory);
    }
  };

  const handleContextMenu = (e: React.MouseEvent, item: FileItem) => {
    e.preventDefault();
    setContextMenu({
      show: true,
      x: e.clientX,
      y: e.clientY,
      item
    });
  };

  const handleDelete = async (item: FileItem) => {
    setDeleteItem(item);
    setShowDeleteDialog(true);
    setContextMenu({ show: false, x: 0, y: 0, item: null });
  };

  const performDelete = async () => {
    if (!deleteItem) return;

    try {
      const endpoint = deleteItem.type === 'folder' ? '/api/admin/media/folders' : '/api/admin/media/files';
      const response = await fetch(`${endpoint}?path=${encodeURIComponent(deleteItem.path)}`, {
        method: 'DELETE'
      });

      if (response.ok) {
        fetchFiles();
        success(
          `${deleteItem.type === 'folder' ? 'Carpeta' : 'Archivo'} eliminado`,
          `"${deleteItem.name}" se ha eliminado correctamente`
        );
      } else {
        const data = await response.json();
        error('Error al eliminar', data.error || 'No se pudo eliminar el elemento');
      }
    } catch (err) {
      error('Error de conexión', 'No se pudo conectar con el servidor');
    }

    setShowDeleteDialog(false);
    setDeleteItem(null);
  };

  const handleRename = async (item: FileItem) => {
    setRenameItem(item);
    setNewRenameValue(item.name);
    setShowRenameDialog(true);
    setContextMenu({ show: false, x: 0, y: 0, item: null });
  };

  const handlePexelsImageSelect = (imageUrl: string, photographer: string, photographerUrl: string, photoId?: number) => {
    // Store the selected image data and show options modal
    setSelectedPexelsImage({
      imageUrl,
      photographer,
      photographerUrl,
      photoId: photoId || 0
    });
    setShowPexelsSearch(false);
    setShowPexelsOptions(true);
  };

  const handleDownloadPexelsImage = async () => {
    if (!selectedPexelsImage) return;

    try {
      setDownloadingPexels(true);

      const response = await fetch('/api/admin/pexels/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          imageUrl: selectedPexelsImage.imageUrl,
          photographer: selectedPexelsImage.photographer,
          photoId: selectedPexelsImage.photoId,
          photographerUrl: selectedPexelsImage.photographerUrl,
          targetPath: currentPath // Save to current folder
        }),
      });

      if (response.ok) {
        const result = await response.json();
        setShowPexelsOptions(false);
        setSelectedPexelsImage(null);

        success(
          'Imagen descargada',
          `"${result.filename}" se ha guardado en ${currentPath || 'uploads'}`
        );

        // Refresh files to show the new image
        fetchFiles();
      } else {
        const errorData = await response.json();
        error('Error al descargar', errorData.error || 'No se pudo descargar la imagen');
      }
    } catch (err) {
      console.error('Error downloading Pexels image:', err);
      error('Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setDownloadingPexels(false);
    }
  };

  const handleSaveAsWebLink = () => {
    if (!selectedPexelsImage) return;

    // Copy the image URL to clipboard for external use
    navigator.clipboard.writeText(selectedPexelsImage.imageUrl);
    setShowPexelsOptions(false);
    setSelectedPexelsImage(null);

    info(
      'URL copiada',
      'La URL de la imagen se ha copiado al portapapeles para uso externo'
    );
  };

  const performRename = async () => {
    if (!renameItem || !newRenameValue || newRenameValue === renameItem.name) {
      setShowRenameDialog(false);
      return;
    }

    try {
      const endpoint = renameItem.type === 'folder' ? '/api/admin/media/folders' : '/api/admin/media/files';
      const response = await fetch(endpoint, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          oldPath: renameItem.path,
          newName: newRenameValue
        })
      });

      if (response.ok) {
        fetchFiles();
        success(
          'Renombrado correctamente',
          `${renameItem.type === 'folder' ? 'Carpeta' : 'Archivo'} renombrado a "${newRenameValue}"`
        );
      } else {
        const data = await response.json();
        error('Error al renombrar', data.error || 'No se pudo renombrar el elemento');
      }
    } catch (err) {
      error('Error de conexión', 'No se pudo conectar con el servidor');
    }

    setShowRenameDialog(false);
    setRenameItem(null);
    setNewRenameValue('');
  };

  const getFileIcon = (item: FileItem) => {
    if (item.type === 'folder') {
      return <FolderIcon className="w-8 h-8 text-blue-500" />;
    }

    const ext = item.extension?.toLowerCase();
    if (['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(ext || '')) {
      return <PhotoIcon className="w-8 h-8 text-green-500" />;
    }
    if (['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'].includes(ext || '')) {
      return <VideoCameraIcon className="w-8 h-8 text-purple-500" />;
    }
    if (['.pdf', '.doc', '.docx', '.txt', '.rtf'].includes(ext || '')) {
      return <DocumentTextIcon className="w-8 h-8 text-red-500" />;
    }
    return <DocumentIcon className="w-8 h-8 text-gray-500" />;
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const pathParts = currentPath.split('/').filter(Boolean);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Media Manager</h1>
          <p className="mt-2 text-gray-600">Gestiona tus archivos multimedia</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowNewFolder(true)}
            className="bg-gray-200 text-gray-800 px-4 py-2 rounded-md hover:bg-gray-300 transition-colors flex items-center"
          >
            <FolderPlusIcon className="w-5 h-5 mr-2" />
            Nueva Carpeta
          </button>

          {/* Pexels Button */}
          {aiSettings?.pexelsApiKey && (
            <button
              onClick={() => setShowPexelsSearch(true)}
              className="bg-orange-600 text-white px-4 py-2 rounded-md hover:bg-orange-700 transition-colors flex items-center"
            >
              <GlobeAltIcon className="w-5 h-5 mr-2" />
              Buscar en Pexels
            </button>
          )}

          <button
            onClick={() => setShowUpload(true)}
            className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center"
          >
            <CloudArrowUpIcon className="w-5 h-5 mr-2" />
            Subir Archivos
          </button>
        </div>
      </div>


      {/* Toolbar */}
      <div className="bg-white p-4 rounded-lg shadow-sm border border-gray-200 mb-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          {/* Breadcrumb Navigation */}
          <div className="flex items-center space-x-2">
            {pathHistory.length > 1 && (
              <button
                onClick={handleGoBack}
                className="p-2 hover:bg-gray-100 rounded-md"
                title="Atrás"
              >
                <ArrowUpIcon className="w-4 h-4 rotate-180" />
              </button>
            )}
            <span
              onClick={() => handleNavigate('')}
              className="text-electric-blue hover:underline cursor-pointer"
            >
              uploads
            </span>
            {pathParts.map((part, index) => (
              <span key={index} className="flex items-center">
                <span className="mx-2 text-gray-400">/</span>
                <span
                  onClick={() => handleNavigate(pathParts.slice(0, index + 1).join('/'))}
                  className="text-electric-blue hover:underline cursor-pointer"
                >
                  {part}
                </span>
              </span>
            ))}
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar archivos..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
              />
            </div>

            {/* Filter */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
            >
              <option value="all">Todos</option>
              <option value="images">Imágenes</option>
              <option value="videos">Videos</option>
              <option value="documents">Documentos</option>
            </select>

            {/* View Mode */}
            <div className="flex border border-gray-300 rounded-md overflow-hidden">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 ${viewMode === 'grid' ? 'bg-electric-blue text-white' : 'bg-white text-gray-700'}`}
              >
                <ViewColumnsIcon className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 ${viewMode === 'list' ? 'bg-electric-blue text-white' : 'bg-white text-gray-700'}`}
              >
                <ListBulletIcon className="w-4 h-4" />
              </button>
            </div>

            {/* Pexels Status Indicator */}
            {!loadingSettings && (
              <div className="flex items-center text-sm">
                {aiSettings?.pexelsApiKey ? (
                  <div className="flex items-center text-green-600 bg-green-50 px-3 py-1 rounded-full">
                    <GlobeAltIcon className="w-4 h-4 mr-1" />
                    Pexels conectado
                  </div>
                ) : (
                  <div className="flex items-center text-gray-500 bg-gray-50 px-3 py-1 rounded-full">
                    <GlobeAltIcon className="w-4 h-4 mr-1" />
                    Pexels no configurado
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* File List */}
      <div className="flex-1 bg-white rounded-lg shadow-sm border border-gray-200">
        {files.length === 0 ? (
          <div className="text-center py-12">
            <FolderIcon className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">Carpeta vacía</h3>
            <p className="text-gray-600 mb-6">No hay archivos en esta carpeta.</p>
          </div>
        ) : viewMode === 'grid' ? (
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-4 p-6">
            {files.map((item) => (
              <div
                key={item.path}
                className="group relative p-4 border border-gray-200 rounded-lg hover:shadow-md transition-shadow cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.type === 'folder') {
                    handleNavigate(item.path);
                  } else if (item.url) {
                    setPreviewFile(item as typeof item & { url: string });
                  }
                }}
                onContextMenu={(e) => handleContextMenu(e, item)}
              >
                <div className="flex flex-col items-center text-center">
                  {item.type === 'file' && item.extension && ['.jpg', '.jpeg', '.png', '.gif', '.webp'].includes(item.extension.toLowerCase()) ? (
                    <img
                      src={item.url}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded mb-2"
                    />
                  ) : (
                    <div className="mb-2">{getFileIcon(item)}</div>
                  )}
                  <span className="text-sm text-gray-900 truncate w-full" title={item.name}>
                    {item.name}
                  </span>
                  {item.size && (
                    <span className="text-xs text-gray-500 mt-1">
                      {formatFileSize(item.size)}
                    </span>
                  )}
                </div>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    const rect = e.currentTarget.getBoundingClientRect();
                    setContextMenu({
                      show: true,
                      x: rect.left,
                      y: rect.bottom + 5,
                      item: item
                    });
                  }}
                  className="context-menu-button absolute top-2 right-2 p-1 opacity-70 group-hover:opacity-100 hover:bg-gray-100 rounded z-10"
                >
                  <EllipsisVerticalIcon className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="divide-y divide-gray-200">
            <div className="grid grid-cols-12 gap-4 p-4 text-sm font-medium text-gray-500 bg-gray-50">
              <div className="col-span-5">Nombre</div>
              <div className="col-span-2">Tipo</div>
              <div className="col-span-2">Tamaño</div>
              <div className="col-span-2">Modificado</div>
              <div className="col-span-1">Acciones</div>
            </div>
            {files.map((item) => (
              <div
                key={item.path}
                className="grid grid-cols-12 gap-4 p-4 hover:bg-gray-50 cursor-pointer"
                onClick={(e) => {
                  e.stopPropagation();
                  if (item.type === 'folder') {
                    handleNavigate(item.path);
                  } else if (item.url) {
                    setPreviewFile(item as typeof item & { url: string });
                  }
                }}
                onContextMenu={(e) => handleContextMenu(e, item)}
              >
                <div className="col-span-5 flex items-center">
                  {getFileIcon(item)}
                  <span className="ml-3 text-sm text-gray-900">{item.name}</span>
                </div>
                <div className="col-span-2 text-sm text-gray-500">
                  {item.type === 'folder' ? 'Carpeta' : item.extension?.toUpperCase().slice(1) || 'Archivo'}
                </div>
                <div className="col-span-2 text-sm text-gray-500">
                  {formatFileSize(item.size)}
                </div>
                <div className="col-span-2 text-sm text-gray-500">
                  {item.lastModified ? new Date(item.lastModified).toLocaleDateString() : ''}
                </div>
                <div className="col-span-1 flex justify-center">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      const rect = e.currentTarget.getBoundingClientRect();
                      setContextMenu({
                        show: true,
                        x: rect.left - 100,
                        y: rect.bottom + 5,
                        item: item
                      });
                    }}
                    className="context-menu-button p-1 hover:bg-gray-200 rounded z-10"
                  >
                    <EllipsisVerticalIcon className="w-4 h-4 text-gray-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {showDeleteDialog && deleteItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-md w-full mx-4 shadow-xl">
            {/* Header with Icon */}
            <div className="flex items-center justify-center pt-6 pb-4">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100">
                <ExclamationTriangleIcon className="h-6 w-6 text-red-600" />
              </div>
            </div>

            {/* Content */}
            <div className="px-6 pb-6">
              <div className="text-center">
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  ¿Confirmar eliminación?
                </h3>
                <p className="text-sm text-gray-500 mb-6">
                  ¿Estás seguro de que quieres eliminar &ldquo;{deleteItem.name}&rdquo;? Esta acción no se puede deshacer.
                </p>
              </div>

              {/* Buttons */}
              <div className="flex flex-col-reverse sm:flex-row sm:justify-center sm:space-x-3 space-y-3 space-y-reverse sm:space-y-0">
                <button
                  onClick={() => {
                    setShowDeleteDialog(false);
                    setDeleteItem(null);
                  }}
                  className="w-full sm:w-auto px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-electric-blue"
                >
                  <XMarkIcon className="w-4 h-4 inline mr-2" />
                  Cancelar
                </button>
                <button
                  onClick={performDelete}
                  className="w-full sm:w-auto px-4 py-2 border border-transparent rounded-md text-sm font-medium text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
                >
                  <TrashIcon className="w-4 h-4 inline mr-2" />
                  Eliminar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Rename Dialog */}
      {showRenameDialog && renameItem && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">
              Renombrar {renameItem.type === 'folder' ? 'Carpeta' : 'Archivo'}
            </h3>
            <input
              type="text"
              value={newRenameValue}
              onChange={(e) => setNewRenameValue(e.target.value)}
              placeholder="Nuevo nombre"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
              onKeyPress={(e) => e.key === 'Enter' && performRename()}
              autoFocus
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => {
                  setShowRenameDialog(false);
                  setRenameItem(null);
                  setNewRenameValue('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={performRename}
                disabled={!newRenameValue || newRenameValue === renameItem.name}
                className="px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Renombrar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {showUpload && (
        <MediaUpload
          currentPath={currentPath}
          onUploadComplete={handleUploadComplete}
          onClose={() => setShowUpload(false)}
        />
      )}

      {/* New Folder Modal */}
      {showNewFolder && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold mb-4">Nueva Carpeta</h3>
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Nombre de la carpeta"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
              onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
            />
            <div className="flex justify-end space-x-3 mt-4">
              <button
                onClick={() => {
                  setShowNewFolder(false);
                  setNewFolderName('');
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
              <button
                onClick={handleCreateFolder}
                className="px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600"
              >
                Crear
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Context Menu */}
      {contextMenu.show && contextMenu.item && (
        <div
          className="context-menu fixed bg-white border border-gray-200 rounded-md shadow-lg py-2"
          style={{
            left: contextMenu.x,
            top: contextMenu.y,
            zIndex: 9999,
            minWidth: '150px'
          }}
        >
          {contextMenu.item.type === 'file' && contextMenu.item.url && (
            <button
              onClick={() => {
                setPreviewFile(contextMenu.item! as typeof contextMenu.item & { url: string });
                setContextMenu({ show: false, x: 0, y: 0, item: null });
              }}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
            >
              <EyeIcon className="w-4 h-4 mr-2" />
              Ver
            </button>
          )}
          <button
            onClick={() => handleRename(contextMenu.item!)}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
          >
            <PencilIcon className="w-4 h-4 mr-2" />
            Renombrar
          </button>
          {contextMenu.item.type === 'file' && (
            <button
              onClick={() => navigator.clipboard.writeText(contextMenu.item!.url || '')}
              className="w-full px-4 py-2 text-left hover:bg-gray-100 flex items-center"
            >
              <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
              Copiar URL
            </button>
          )}
          <button
            onClick={() => handleDelete(contextMenu.item!)}
            className="w-full px-4 py-2 text-left hover:bg-gray-100 text-red-600 flex items-center"
          >
            <TrashIcon className="w-4 h-4 mr-2" />
            Eliminar
          </button>
        </div>
      )}

      {/* File Preview */}
      {previewFile && (
        <MediaPreview
          file={previewFile}
          onClose={() => setPreviewFile(null)}
        />
      )}

      {/* Pexels Image Selector */}
      <PexelsImageSelector
        isOpen={showPexelsSearch}
        onClose={() => setShowPexelsSearch(false)}
        onSelect={handlePexelsImageSelect}
        enableDownload={aiSettings?.downloadPexelsImages}
      />

      {/* Pexels Options Modal */}
      {showPexelsOptions && selectedPexelsImage && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Opciones de Imagen Pexels
            </h3>

            <div className="mb-4">
              <img
                src={selectedPexelsImage.imageUrl}
                alt={`Foto por ${selectedPexelsImage.photographer}`}
                className="w-full h-32 object-cover rounded-lg"
              />
              <p className="text-sm text-gray-600 mt-2">
                Por: {selectedPexelsImage.photographer}
              </p>
            </div>

            <div className="space-y-3">
              <button
                onClick={() => handleDownloadPexelsImage()}
                disabled={downloadingPexels}
                className="w-full flex items-center justify-center px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <CloudArrowDownIcon className="w-5 h-5 mr-2" />
                {downloadingPexels ? 'Descargando...' : 'Descargar al Servidor'}
              </button>

              <button
                onClick={() => handleSaveAsWebLink()}
                className="w-full flex items-center justify-center px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              >
                <LinkIcon className="w-5 h-5 mr-2" />
                Copiar URL de la Web
              </button>
            </div>

            <div className="flex justify-end mt-6">
              <button
                onClick={() => {
                  setShowPexelsOptions(false);
                  setSelectedPexelsImage(null);
                }}
                className="px-4 py-2 text-gray-600 hover:text-gray-800"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}