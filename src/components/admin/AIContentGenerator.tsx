'use client';

import { useState } from 'react';
import {
  SparklesIcon,
  DocumentTextIcon,
  ClockIcon,
  TagIcon,
  UserIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

interface GeneratedContent {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  readingTime: number;
  image?: string;
  imagePhotographer?: string;
  imagePhotographerUrl?: string;
}

interface AIContentGeneratorProps {
  onContentGenerated: (content: GeneratedContent) => void;
  onClose: () => void;
}

export default function AIContentGenerator({ onContentGenerated, onClose }: AIContentGeneratorProps) {
  const [prompt, setPrompt] = useState('');
  const [tone, setTone] = useState('profesional');
  const [length, setLength] = useState('medio');
  const [language, setLanguage] = useState('es');
  const [category, setCategory] = useState('');
  const [includeCode, setIncludeCode] = useState(false);
  const [targetAudience, setTargetAudience] = useState('general');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState('');

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Por favor, ingresa un tema o prompt para generar el contenido');
      return;
    }

    setGenerating(true);
    setError('');

    try {
      const response = await fetch('/api/admin/ai/generate-blog', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          prompt: prompt.trim(),
          tone,
          length,
          language,
          category,
          includeCode,
          targetAudience
        }),
      });

      if (response.ok) {
        const data = await response.json();
        onContentGenerated(data.content);
      } else {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Error al generar el contenido');
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Error desconocido');
    } finally {
      setGenerating(false);
    }
  };

  const examplePrompts = [
    "Tendencias de desarrollo web en 2024",
    "Guía completa de Next.js para principiantes",
    "Mejores prácticas de UX/UI para e-commerce",
    "Cómo optimizar el SEO de tu sitio web",
    "Introducción al marketing digital para PyMEs"
  ];

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <SparklesIcon className="w-6 h-6 text-purple-500 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Generador de Contenido con IA</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-auto p-6">
          {error && (
            <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg flex items-center">
              <ExclamationTriangleIcon className="w-5 h-5 text-red-500 mr-2" />
              <span className="text-red-800">{error}</span>
            </div>
          )}

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Left Column - Configuration */}
            <div className="space-y-6">
              {/* Prompt */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tema o Prompt *
                </label>
                <textarea
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="Describe el tema sobre el que quieres escribir..."
                  rows={4}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent resize-none"
                />
                <p className="mt-1 text-xs text-gray-500">
                  Sé específico para obtener mejores resultados
                </p>
              </div>

              {/* Example Prompts */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Ejemplos de prompts
                </label>
                <div className="space-y-2">
                  {examplePrompts.map((example, index) => (
                    <button
                      key={index}
                      onClick={() => setPrompt(example)}
                      className="w-full text-left p-2 text-sm bg-gray-50 hover:bg-gray-100 rounded border transition-colors"
                    >
                      {example}
                    </button>
                  ))}
                </div>
              </div>

              {/* Tone */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Tono del artículo
                </label>
                <select
                  value={tone}
                  onChange={(e) => setTone(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                >
                  <option value="profesional">Profesional</option>
                  <option value="casual">Casual</option>
                  <option value="tecnico">Técnico</option>
                  <option value="educativo">Educativo</option>
                  <option value="persuasivo">Persuasivo</option>
                  <option value="inspiracional">Inspiracional</option>
                </select>
              </div>

              {/* Length */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Longitud del artículo
                </label>
                <select
                  value={length}
                  onChange={(e) => setLength(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                >
                  <option value="corto">Corto (500-800 palabras)</option>
                  <option value="medio">Medio (800-1200 palabras)</option>
                  <option value="largo">Largo (1200-2000 palabras)</option>
                  <option value="extenso">Extenso (2000+ palabras)</option>
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoría sugerida
                </label>
                <input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="ej: Desarrollo Web, Marketing Digital..."
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                />
              </div>
            </div>

            {/* Right Column - Advanced Options */}
            <div className="space-y-6">
              {/* Target Audience */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Audiencia objetivo
                </label>
                <select
                  value={targetAudience}
                  onChange={(e) => setTargetAudience(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                >
                  <option value="general">Audiencia general</option>
                  <option value="principiantes">Principiantes</option>
                  <option value="intermedios">Usuarios intermedios</option>
                  <option value="avanzados">Usuarios avanzados</option>
                  <option value="desarrolladores">Desarrolladores</option>
                  <option value="empresarios">Empresarios/CEOs</option>
                  <option value="marketers">Profesionales de marketing</option>
                </select>
              </div>

              {/* Language */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Idioma
                </label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                >
                  <option value="es">Español</option>
                  <option value="en">English</option>
                </select>
              </div>

              {/* Include Code */}
              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="includeCode"
                  checked={includeCode}
                  onChange={(e) => setIncludeCode(e.target.checked)}
                  className="w-4 h-4 text-electric-blue bg-gray-100 border-gray-300 rounded focus:ring-electric-blue focus:ring-2"
                />
                <label htmlFor="includeCode" className="ml-2 text-sm text-gray-700">
                  Incluir ejemplos de código
                </label>
              </div>

              {/* Info Panel */}
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                  <CheckCircleIcon className="w-4 h-4 mr-1" />
                  El contenido generado incluirá:
                </h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li className="flex items-center">
                    <DocumentTextIcon className="w-3 h-3 mr-2" />
                    Título optimizado para SEO
                  </li>
                  <li className="flex items-center">
                    <TagIcon className="w-3 h-3 mr-2" />
                    Meta descripción y keywords
                  </li>
                  <li className="flex items-center">
                    <ClockIcon className="w-3 h-3 mr-2" />
                    Tiempo de lectura estimado
                  </li>
                  <li className="flex items-center">
                    <UserIcon className="w-3 h-3 mr-2" />
                    Contenido estructurado con H2/H3
                  </li>
                </ul>
              </div>

              {/* Tips */}
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                <h4 className="font-medium text-yellow-900 mb-2">💡 Consejos:</h4>
                <ul className="text-sm text-yellow-800 space-y-1">
                  <li>• Sé específico en tu prompt para mejores resultados</li>
                  <li>• Menciona palabras clave importantes</li>
                  <li>• Revisa y edita el contenido generado</li>
                  <li>• Agrega tu toque personal al artículo</li>
                </ul>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {generating && (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-electric-blue mr-2"></div>
                  Generando contenido con IA...
                </div>
              )}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleGenerate}
                disabled={generating || !prompt.trim()}
                className="inline-flex items-center px-6 py-2 bg-electric-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {generating ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Generando...
                  </>
                ) : (
                  <>
                    <SparklesIcon className="w-4 h-4 mr-2" />
                    Generar Contenido
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}