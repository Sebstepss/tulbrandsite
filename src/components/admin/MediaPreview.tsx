'use client';

import { useState } from 'react';
import { XMarkIcon, ArrowDownTrayIcon, ClipboardDocumentIcon } from '@heroicons/react/24/outline';

interface MediaPreviewProps {
  file: {
    name: string;
    url: string;
    extension?: string;
    size?: number;
    path: string;
  };
  onClose: () => void;
}

export default function MediaPreview({ file, onClose }: MediaPreviewProps) {
  const [copySuccess, setCopySuccess] = useState(false);

  const isImage = file.extension && ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg'].includes(file.extension.toLowerCase());
  const isVideo = file.extension && ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm'].includes(file.extension.toLowerCase());
  const isPdf = file.extension?.toLowerCase() === '.pdf';

  const handleCopyUrl = async () => {
    try {
      await navigator.clipboard.writeText(file.url);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (error) {
      console.error('Failed to copy URL:', error);
    }
  };

  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = file.url;
    link.download = file.name;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return '';
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return Math.round(bytes / Math.pow(1024, i) * 100) / 100 + ' ' + sizes[i];
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-200">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 truncate">{file.name}</h3>
            <div className="flex items-center space-x-4 mt-1 text-sm text-gray-500">
              <span>{file.extension?.toUpperCase().slice(1) || 'Archivo'}</span>
              {file.size && <span>{formatFileSize(file.size)}</span>}
              <span className="text-xs bg-gray-100 px-2 py-1 rounded">{file.path}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2 ml-4">
            <button
              onClick={handleCopyUrl}
              className={`p-2 rounded-md transition-colors ${
                copySuccess
                  ? 'bg-green-100 text-green-600'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
              title="Copiar URL"
            >
              <ClipboardDocumentIcon className="w-5 h-5" />
            </button>

            <button
              onClick={handleDownload}
              className="p-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-md transition-colors"
              title="Descargar"
            >
              <ArrowDownTrayIcon className="w-5 h-5" />
            </button>

            <button
              onClick={onClose}
              className="p-2 bg-gray-100 text-gray-600 hover:bg-gray-200 rounded-md transition-colors"
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4 max-h-[calc(90vh-8rem)] overflow-auto">
          {isImage ? (
            <div className="flex justify-center">
              <img
                src={file.url}
                alt={file.name}
                className="max-w-full max-h-full object-contain rounded-lg"
                style={{ maxHeight: 'calc(90vh - 12rem)' }}
              />
            </div>
          ) : isVideo ? (
            <div className="flex justify-center">
              <video
                controls
                className="max-w-full max-h-full rounded-lg"
                style={{ maxHeight: 'calc(90vh - 12rem)' }}
              >
                <source src={file.url} />
                Tu navegador no soporta el elemento de video.
              </video>
            </div>
          ) : isPdf ? (
            <div className="flex justify-center">
              <iframe
                src={file.url}
                className="w-full rounded-lg"
                style={{ height: 'calc(90vh - 12rem)' }}
                title={file.name}
              />
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">📄</div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">Vista previa no disponible</h3>
              <p className="text-gray-600 mb-6">
                Este tipo de archivo no puede ser visualizado en el navegador.
              </p>
              <button
                onClick={handleDownload}
                className="bg-electric-blue text-white px-6 py-2 rounded-md hover:bg-blue-600 transition-colors inline-flex items-center"
              >
                <ArrowDownTrayIcon className="w-5 h-5 mr-2" />
                Descargar Archivo
              </button>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-4 bg-gray-50">
          <div className="flex items-center justify-between text-sm">
            <div className="text-gray-600">
              URL: <span className="font-mono text-xs bg-white px-2 py-1 rounded border">{file.url}</span>
            </div>

            {copySuccess && (
              <div className="text-green-600 font-medium">
                ¡URL copiada al portapapeles!
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}