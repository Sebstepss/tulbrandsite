'use client';

import { useState, useRef } from 'react';
import { CloudArrowUpIcon, XMarkIcon } from '@heroicons/react/24/outline';

interface MediaUploadProps {
  currentPath: string;
  onUploadComplete: () => void;
  onClose: () => void;
}

interface UploadFile {
  file: File;
  progress: number;
  status: 'pending' | 'uploading' | 'completed' | 'error';
  error?: string;
}

export default function MediaUpload({ currentPath, onUploadComplete, onClose }: MediaUploadProps) {
  const [files, setFiles] = useState<UploadFile[]>([]);
  const [isDragOver, setIsDragOver] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);

    const droppedFiles = Array.from(e.dataTransfer.files);
    addFiles(droppedFiles);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      const selectedFiles = Array.from(e.target.files);
      addFiles(selectedFiles);
    }
  };

  const addFiles = (newFiles: File[]) => {
    const uploadFiles: UploadFile[] = newFiles.map(file => ({
      file,
      progress: 0,
      status: 'pending'
    }));

    setFiles(prev => [...prev, ...uploadFiles]);
  };

  const removeFile = (index: number) => {
    setFiles(prev => prev.filter((_, i) => i !== index));
  };

  const uploadFile = async (uploadFile: UploadFile, index: number): Promise<void> => {
    return new Promise((resolve, reject) => {
      const formData = new FormData();
      formData.append('files', uploadFile.file);
      if (currentPath) formData.append('folder', currentPath);

      const xhr = new XMLHttpRequest();

      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          const progress = Math.round((e.loaded / e.total) * 100);
          setFiles(prev => prev.map((f, i) =>
            i === index ? { ...f, progress, status: 'uploading' } : f
          ));
        }
      });

      xhr.addEventListener('load', () => {
        if (xhr.status === 200) {
          setFiles(prev => prev.map((f, i) =>
            i === index ? { ...f, progress: 100, status: 'completed' } : f
          ));
          resolve();
        } else {
          const errorMsg = xhr.responseText || 'Upload failed';
          setFiles(prev => prev.map((f, i) =>
            i === index ? { ...f, status: 'error', error: errorMsg } : f
          ));
          reject(new Error(errorMsg));
        }
      });

      xhr.addEventListener('error', () => {
        setFiles(prev => prev.map((f, i) =>
          i === index ? { ...f, status: 'error', error: 'Network error' } : f
        ));
        reject(new Error('Network error'));
      });

      xhr.open('POST', '/api/admin/media');
      xhr.send(formData);
    });
  };

  const handleUploadAll = async () => {
    setIsUploading(true);

    const pendingFiles = files.filter(f => f.status === 'pending');

    try {
      for (let i = 0; i < files.length; i++) {
        if (files[i].status === 'pending') {
          await uploadFile(files[i], i);
        }
      }

      onUploadComplete();
    } catch (error) {
      console.error('Upload error:', error);
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-gray-200';
      case 'uploading': return 'bg-blue-500';
      case 'completed': return 'bg-green-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-200';
    }
  };

  const allCompleted = files.every(f => f.status === 'completed');
  const hasFiles = files.length > 0;
  const canUpload = hasFiles && files.some(f => f.status === 'pending') && !isUploading;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg max-w-2xl w-full mx-4 max-h-[80vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h3 className="text-lg font-semibold">Subir Archivos</h3>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>

        {/* Upload Area */}
        <div className="p-6">
          <div
            className={`border-2 border-dashed rounded-lg p-8 text-center transition-colors ${
              isDragOver
                ? 'border-electric-blue bg-blue-50'
                : 'border-gray-300 hover:border-electric-blue'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <CloudArrowUpIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <div className="text-lg font-medium text-gray-900 mb-2">
              Arrastra archivos aquí o haz clic para seleccionar
            </div>
            <div className="text-sm text-gray-500 mb-4">
              Soporta múltiples archivos de cualquier tipo
            </div>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
            >
              Seleccionar Archivos
            </button>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              onChange={handleFileSelect}
              className="hidden"
            />
          </div>

          {/* Current Path */}
          {currentPath && (
            <div className="mt-4 text-sm text-gray-600">
              Subiendo a: <span className="font-medium">uploads/{currentPath}</span>
            </div>
          )}
        </div>

        {/* File List */}
        {hasFiles && (
          <div className="border-t border-gray-200">
            <div className="max-h-64 overflow-y-auto">
              {files.map((uploadFile, index) => (
                <div key={index} className="flex items-center justify-between p-4 border-b border-gray-100 last:border-b-0">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm font-medium text-gray-900 truncate">
                        {uploadFile.file.name}
                      </span>
                      <span className="text-xs text-gray-500 ml-2">
                        {formatFileSize(uploadFile.file.size)}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all duration-300 ${getStatusColor(uploadFile.status)}`}
                        style={{ width: `${uploadFile.progress}%` }}
                      ></div>
                    </div>

                    {/* Status */}
                    <div className="flex items-center justify-between mt-1">
                      <span className="text-xs text-gray-500">
                        {uploadFile.status === 'pending' && 'Pendiente'}
                        {uploadFile.status === 'uploading' && `Subiendo... ${uploadFile.progress}%`}
                        {uploadFile.status === 'completed' && 'Completado'}
                        {uploadFile.status === 'error' && `Error: ${uploadFile.error}`}
                      </span>
                    </div>
                  </div>

                  {/* Remove Button */}
                  {uploadFile.status === 'pending' && (
                    <button
                      onClick={() => removeFile(index)}
                      className="ml-4 p-1 text-gray-400 hover:text-red-600"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>

            {/* Actions */}
            <div className="p-4 bg-gray-50 flex justify-between items-center">
              <div className="text-sm text-gray-600">
                {files.length} archivo{files.length !== 1 ? 's' : ''} seleccionado{files.length !== 1 ? 's' : ''}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={onClose}
                  className="px-4 py-2 text-gray-600 hover:text-gray-800"
                  disabled={isUploading}
                >
                  {allCompleted ? 'Cerrar' : 'Cancelar'}
                </button>

                {canUpload && (
                  <button
                    onClick={handleUploadAll}
                    className="px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors disabled:opacity-50"
                    disabled={isUploading}
                  >
                    {isUploading ? 'Subiendo...' : 'Subir Todo'}
                  </button>
                )}

                {allCompleted && (
                  <button
                    onClick={() => {
                      onUploadComplete();
                      onClose();
                    }}
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors"
                  >
                    Finalizar
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}