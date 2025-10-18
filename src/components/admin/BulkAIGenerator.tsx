'use client';

import { useState } from 'react';
import {
  SparklesIcon,
  DocumentPlusIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  EyeIcon,
  ArrowPathIcon,
  RocketLaunchIcon
} from '@heroicons/react/24/outline';

interface BulkGenerationSettings {
  topics: string[];
  tone: string;
  length: string;
  language: string;
  category: string;
  includeCode: boolean;
  targetAudience: string;
  publishImmediately: boolean;
  author: string;
}

interface GeneratedPost {
  id: string;
  title: string;
  content: string;
  category: string;
  excerpt: string;
  tags: string[];
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string[];
  image?: string;
  imagePhotographer?: string;
  imagePhotographerUrl?: string;
  slug: string;
  readingTime: number;
  status: 'generated' | 'publishing' | 'published' | 'error';
  error?: string;
  publishedId?: string;
}

interface GenerationProgress {
  total: number;
  completed: number;
  failed: number;
  current: string;
  generationProgress?: number;
  results: Array<{
    title: string;
    status: 'success' | 'error';
    error?: string;
  }>;
}

interface BulkAIGeneratorProps {
  onClose: () => void;
  onComplete: (results: any[]) => void;
}

export default function BulkAIGenerator({ onClose, onComplete }: BulkAIGeneratorProps) {
  const [settings, setSettings] = useState<BulkGenerationSettings>({
    topics: [''],
    tone: 'profesional',
    length: 'medio',
    language: 'es',
    category: '',
    includeCode: false,
    targetAudience: 'general',
    publishImmediately: false,
    author: ''
  });

  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState<GenerationProgress | null>(null);
  const [error, setError] = useState('');
  const [generatedPosts, setGeneratedPosts] = useState<GeneratedPost[]>([]);
  const [currentTypingPost, setCurrentTypingPost] = useState<string | null>(null);

  const topicSuggestions = [
    "Tendencias de desarrollo web 2024",
    "Guía completa de Next.js",
    "Mejores prácticas de UX/UI",
    "SEO para sitios web modernos",
    "Marketing digital para PyMEs",
    "Introducción a TypeScript",
    "Diseño responsive con CSS Grid",
    "Optimización de performance web",
    "Seguridad en aplicaciones web",
    "E-commerce: mejores prácticas"
  ];

  const handleAddTopic = () => {
    setSettings(prev => ({
      ...prev,
      topics: [...prev.topics, '']
    }));
  };

  const handleRemoveTopic = (index: number) => {
    if (settings.topics.length > 1) {
      setSettings(prev => ({
        ...prev,
        topics: prev.topics.filter((_, i) => i !== index)
      }));
    }
  };

  const handleTopicChange = (index: number, value: string) => {
    setSettings(prev => ({
      ...prev,
      topics: prev.topics.map((topic, i) => i === index ? value : topic)
    }));
  };

  const handleUseSuggestion = (suggestion: string) => {
    const emptyIndex = settings.topics.findIndex(topic => !topic.trim());
    if (emptyIndex !== -1) {
      handleTopicChange(emptyIndex, suggestion);
    } else {
      setSettings(prev => ({
        ...prev,
        topics: [...prev.topics, suggestion]
      }));
    }
  };


  // Publish individual post
  const publishPost = async (postId: string) => {
    const post = generatedPosts.find(p => p.id === postId);
    if (!post) return;

    setGeneratedPosts(prev => prev.map(p =>
      p.id === postId ? { ...p, status: 'publishing' } : p
    ));

    try {
      const postData = {
        ...post,
        author: settings.author,
        published: true,
        publishedAt: new Date().toISOString(),
        tags: post.tags || [],
        metaKeywords: post.metaKeywords || []
      };

      // Remove the id and status fields that are not needed for the API
      const { id, status, typingProgress, publishedId, ...apiData } = postData;

      console.log('Publishing individual post:', post.title);

      const response = await fetch('/api/admin/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiData)
      });

      const result = await response.json();

      if (response.ok) {
        setGeneratedPosts(prev => prev.map(p =>
          p.id === postId
            ? { ...p, status: 'published', publishedId: result.post?.id }
            : p
        ));
        console.log('Post published successfully:', result.post?.id);
      } else {
        throw new Error(result.error || 'Error publishing post');
      }
    } catch (error) {
      console.error('Error publishing post:', error);
      setGeneratedPosts(prev => prev.map(p =>
        p.id === postId
          ? { ...p, status: 'error', error: error.message }
          : p
      ));
    }
  };

  // Publish all generated posts
  const publishAllPosts = async () => {
    const unpublishedPosts = generatedPosts.filter(p => p.status === 'generated');

    for (const post of unpublishedPosts) {
      await publishPost(post.id);
      // Small delay between publications
      await new Promise(resolve => setTimeout(resolve, 500));
    }
  };

  const generateBulkContent = async () => {
    const validTopics = settings.topics.filter(topic => topic.trim());

    if (validTopics.length === 0) {
      setError('Por favor, agrega al menos un tema válido');
      return;
    }

    if (!settings.author.trim()) {
      setError('Por favor, especifica el autor de los posts');
      return;
    }

    setIsGenerating(true);
    setError('');
    setGeneratedPosts([]); // Clear previous posts
    setCurrentTypingPost(null);
    setProgress({
      total: validTopics.length,
      completed: 0,
      failed: 0,
      current: '',
      results: []
    });

    const results = [];

    for (let i = 0; i < validTopics.length; i++) {
      const topic = validTopics[i];

      // Create placeholder post with ID for animation
      const postId = `post-${Date.now()}-${i}`;

      setProgress(prev => prev ? {
        ...prev,
        current: topic
      } : null);

      // Start typing animation for this topic
      setCurrentTypingPost(postId);

      // Simulate content generation progress
      const simulateGenerationProgress = () => {
        let progress = 0;
        const interval = setInterval(() => {
          progress += Math.random() * 15 + 5; // Random increment between 5-20%
          if (progress >= 100) {
            progress = 100;
            clearInterval(interval);
          }
          // Update a temporary progress for the current generation
          setProgress(prev => prev ? {
            ...prev,
            generationProgress: progress
          } : null);
        }, 200);
        return interval;
      };

      const progressInterval = simulateGenerationProgress();

      try {
        // Generate content
        const generateResponse = await fetch('/api/admin/ai/generate-blog', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            prompt: topic,
            tone: settings.tone,
            length: settings.length,
            language: settings.language,
            category: settings.category,
            includeCode: settings.includeCode,
            targetAudience: settings.targetAudience
          }),
        });

        if (!generateResponse.ok) {
          throw new Error('Error generando contenido');
        }

        // Clear the progress interval and animation
        clearInterval(progressInterval);
        setCurrentTypingPost(null);
        setProgress(prev => prev ? {
          ...prev,
          generationProgress: undefined
        } : null);

        const generateResult = await generateResponse.json();
        console.log('Generate API response:', generateResult);

        const { content } = generateResult;
        console.log('Generated content structure:', {
          hasTitle: !!content?.title,
          hasContent: !!content?.content,
          hasCategory: !!content?.category,
          contentKeys: Object.keys(content || {})
        });

        // Create a new post object with unique ID
        const postId = `post-${Date.now()}-${i}`;
        const newPost: GeneratedPost = {
          id: postId,
          title: content.title || 'Sin título',
          content: content.content || '',
          category: content.category || settings.category || 'General',
          excerpt: content.excerpt || '',
          tags: content.tags || [],
          metaTitle: content.metaTitle || content.title || '',
          metaDescription: content.metaDescription || content.excerpt || '',
          metaKeywords: content.metaKeywords || [],
          image: content.image || '',
          imagePhotographer: content.imagePhotographer || '',
          imagePhotographerUrl: content.imagePhotographerUrl || '',
          slug: content.slug || '',
          readingTime: content.readingTime || 5,
          status: 'generated'
        };

        // Add to generated posts
        setGeneratedPosts(prev => [...prev, newPost]);

        // If publish immediately is enabled, publish the post
        if (settings.publishImmediately) {
          setTimeout(() => {
            publishPost(postId);
          }, 500);
        }

        results.push(content);

        setProgress(prev => prev ? {
          ...prev,
          completed: prev.completed + 1,
          results: [...prev.results, {
            title: content.title,
            status: 'success'
          }]
        } : null);

      } catch (error) {
        // Clear the progress interval and animation on error
        clearInterval(progressInterval);
        setCurrentTypingPost(null);

        console.error('Error generating content for topic:', topic, error);

        setProgress(prev => prev ? {
          ...prev,
          failed: prev.failed + 1,
          results: [...prev.results, {
            title: topic,
            status: 'error',
            error: error instanceof Error ? error.message : 'Error desconocido'
          }]
        } : null);
      }

      // Small delay between requests to avoid rate limiting
      if (i < validTopics.length - 1) {
        await new Promise(resolve => setTimeout(resolve, 1000));
      }
    }

    setIsGenerating(false);
    setProgress(prev => prev ? { ...prev, current: '' } : null);
  };

  const handleComplete = () => {
    onComplete(progress?.results || []);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div className="flex items-center">
            <SparklesIcon className="w-6 h-6 text-purple-500 mr-2" />
            <h2 className="text-xl font-semibold text-gray-900">Generador Masivo de Posts con IA</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <XMarkIcon className="w-5 h-5" />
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

          {!isGenerating && !progress && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Topics */}
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Temas para generar posts ({settings.topics.filter(t => t.trim()).length})
                  </label>
                  <div className="space-y-2">
                    {settings.topics.map((topic, index) => (
                      <div key={index} className="flex gap-2">
                        <input
                          type="text"
                          value={topic}
                          onChange={(e) => handleTopicChange(index, e.target.value)}
                          placeholder={`Tema ${index + 1}...`}
                          className="flex-1 px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                        />
                        {settings.topics.length > 1 && (
                          <button
                            type="button"
                            onClick={() => handleRemoveTopic(index)}
                            className="px-3 py-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={handleAddTopic}
                    className="mt-2 inline-flex items-center px-3 py-2 text-sm bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                  >
                    <DocumentPlusIcon className="w-4 h-4 mr-1" />
                    Agregar tema
                  </button>
                </div>

                {/* Topic Suggestions */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sugerencias de temas
                  </label>
                  <div className="grid grid-cols-1 gap-2 max-h-40 overflow-y-auto">
                    {topicSuggestions.map((suggestion, index) => (
                      <button
                        key={index}
                        type="button"
                        onClick={() => handleUseSuggestion(suggestion)}
                        className="text-left p-2 text-sm bg-blue-50 hover:bg-blue-100 text-blue-800 rounded border transition-colors"
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Author */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Autor de los posts *
                  </label>
                  <input
                    type="text"
                    value={settings.author}
                    onChange={(e) => setSettings(prev => ({ ...prev, author: e.target.value }))}
                    placeholder="Nombre del autor"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  />
                </div>
              </div>

              {/* Right Column - Settings */}
              <div className="space-y-6">
                {/* Tone */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Tono general
                  </label>
                  <select
                    value={settings.tone}
                    onChange={(e) => setSettings(prev => ({ ...prev, tone: e.target.value }))}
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
                    Longitud de artículos
                  </label>
                  <select
                    value={settings.length}
                    onChange={(e) => setSettings(prev => ({ ...prev, length: e.target.value }))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  >
                    <option value="corto">Corto (500-800 palabras)</option>
                    <option value="medio">Medio (800-1200 palabras)</option>
                    <option value="largo">Largo (1200-2000 palabras)</option>
                  </select>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Categoría por defecto
                  </label>
                  <input
                    type="text"
                    value={settings.category}
                    onChange={(e) => setSettings(prev => ({ ...prev, category: e.target.value }))}
                    placeholder="ej: Desarrollo Web, Marketing Digital..."
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  />
                </div>

                {/* Target Audience */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Audiencia objetivo
                  </label>
                  <select
                    value={settings.targetAudience}
                    onChange={(e) => setSettings(prev => ({ ...prev, targetAudience: e.target.value }))}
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

                {/* Options */}
                <div className="space-y-3">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="includeCode"
                      checked={settings.includeCode}
                      onChange={(e) => setSettings(prev => ({ ...prev, includeCode: e.target.checked }))}
                      className="w-4 h-4 text-electric-blue bg-gray-100 border-gray-300 rounded focus:ring-electric-blue focus:ring-2"
                    />
                    <label htmlFor="includeCode" className="ml-2 text-sm text-gray-700">
                      Incluir ejemplos de código cuando sea relevante
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="publishImmediately"
                      checked={settings.publishImmediately}
                      onChange={(e) => setSettings(prev => ({ ...prev, publishImmediately: e.target.checked }))}
                      className="w-4 h-4 text-electric-blue bg-gray-100 border-gray-300 rounded focus:ring-electric-blue focus:ring-2"
                    />
                    <label htmlFor="publishImmediately" className="ml-2 text-sm text-gray-700">
                      Publicar inmediatamente (si no, se guardarán como borradores)
                    </label>
                  </div>
                </div>

                {/* Estimation */}
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2 flex items-center">
                    <ClockIcon className="w-4 h-4 mr-1" />
                    Estimación de tiempo
                  </h4>
                  <p className="text-sm text-blue-800">
                    {settings.topics.filter(t => t.trim()).length} posts × 30-60 segundos ≈{' '}
                    {Math.ceil((settings.topics.filter(t => t.trim()).length * 45) / 60)} minutos
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Progress View */}
          {isGenerating && progress && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 bg-purple-100 rounded-full mb-4">
                  <SparklesIcon className="w-8 h-8 text-purple-600 animate-pulse" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Generando contenido con IA...
                </h3>
                <p className="text-gray-600">
                  {progress.current && `Trabajando en: ${progress.current}`}
                </p>

                {/* Typing Animation During Generation */}
                {currentTypingPost && progress.generationProgress !== undefined && (
                  <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                    <div className="flex items-center text-sm text-blue-700 mb-2">
                      <ArrowPathIcon className="w-4 h-4 mr-2 animate-spin" />
                      Generando contenido... {Math.round(progress.generationProgress)}%
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${progress.generationProgress}%` }}
                      />
                    </div>
                    {/* Simulated typing effect */}
                    <div className="mt-3 text-xs text-blue-600 font-mono bg-white p-2 rounded border">
                      <div className="flex items-center">
                        <span>Escribiendo artículo</span>
                        <span className="ml-1 animate-pulse">|</span>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Progress Bar */}
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-electric-blue h-3 rounded-full transition-all duration-300"
                  style={{
                    width: `${((progress.completed + progress.failed) / progress.total) * 100}%`
                  }}
                ></div>
              </div>

              {/* Stats */}
              <div className="grid grid-cols-3 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-gray-900">{progress.total}</div>
                  <div className="text-sm text-gray-600">Total</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-600">{progress.completed}</div>
                  <div className="text-sm text-gray-600">Completados</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-red-600">{progress.failed}</div>
                  <div className="text-sm text-gray-600">Errores</div>
                </div>
              </div>

              {/* Results List */}
              {progress.results.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-medium text-gray-900">Resultados:</h4>
                  <div className="max-h-40 overflow-y-auto space-y-1">
                    {progress.results.map((result, index) => (
                      <div
                        key={index}
                        className={`flex items-center p-2 rounded text-sm ${
                          result.status === 'success'
                            ? 'bg-green-50 text-green-800'
                            : 'bg-red-50 text-red-800'
                        }`}
                      >
                        {result.status === 'success' ? (
                          <CheckCircleIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        ) : (
                          <ExclamationTriangleIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                        )}
                        <span className="flex-1">{result.title}</span>
                        {result.error && (
                          <span className="text-xs opacity-75">({result.error})</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Generated Posts View */}
          {generatedPosts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">
                  Posts Generados ({generatedPosts.length})
                </h3>
                {generatedPosts.some(p => p.status === 'generated') && (
                  <button
                    onClick={publishAllPosts}
                    disabled={generatedPosts.some(p => p.status === 'publishing')}
                    className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <RocketLaunchIcon className="w-4 h-4 mr-2" />
                    Publicar Todos
                  </button>
                )}
              </div>

              <div className="max-h-96 overflow-y-auto space-y-3">
                {generatedPosts.map((post) => (
                  <div
                    key={post.id}
                    className="border border-gray-200 rounded-lg p-4 bg-white"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <h4 className="font-medium text-gray-900 truncate">
                          {post.title}
                        </h4>
                        <p className="text-sm text-gray-600 mt-1 overflow-hidden" style={{
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical'
                        }}>
                          {post.excerpt || 'Sin descripción'}
                        </p>


                        {/* Post Info */}
                        <div className="flex items-center mt-2 space-x-4 text-xs text-gray-500">
                          <span>Categoría: {post.category}</span>
                          <span>Tiempo de lectura: {post.readingTime} min</span>
                          {post.tags.length > 0 && (
                            <span>Tags: {post.tags.slice(0, 2).join(', ')}</span>
                          )}
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex items-center space-x-2 ml-4">
                        {/* Status Badge */}
                        <div className={`px-2 py-1 rounded-full text-xs font-medium ${
                          post.status === 'generated' ? 'bg-blue-100 text-blue-800' :
                          post.status === 'publishing' ? 'bg-yellow-100 text-yellow-800' :
                          post.status === 'published' ? 'bg-green-100 text-green-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {post.status === 'generated' ? 'Generado' :
                           post.status === 'publishing' ? 'Publicando...' :
                           post.status === 'published' ? 'Publicado' :
                           'Error'}
                        </div>

                        {/* Action Button */}
                        {post.status === 'generated' && (
                          <button
                            onClick={() => publishPost(post.id)}
                            className="inline-flex items-center px-3 py-1 bg-orange-600 text-white rounded text-sm hover:bg-orange-700 transition-colors"
                          >
                            <PaperAirplaneIcon className="w-3 h-3 mr-1" />
                            Publicar
                          </button>
                        )}

                        {post.status === 'publishing' && (
                          <div className="inline-flex items-center px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-sm">
                            <ArrowPathIcon className="w-3 h-3 mr-1 animate-spin" />
                            Publicando...
                          </div>
                        )}

                        {post.status === 'published' && (
                          <div className="inline-flex items-center px-3 py-1 bg-green-100 text-green-800 rounded text-sm">
                            <CheckCircleIcon className="w-3 h-3 mr-1" />
                            Publicado
                          </div>
                        )}

                        {post.status === 'error' && (
                          <div className="inline-flex items-center px-3 py-1 bg-red-100 text-red-800 rounded text-sm">
                            <ExclamationTriangleIcon className="w-3 h-3 mr-1" />
                            Error
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Error Message */}
                    {post.error && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                        Error: {post.error}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Completed View - Show when generation is done */}
          {!isGenerating && progress && generatedPosts.length === 0 && (
            <div className="text-center space-y-6">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
                <CheckCircleIcon className="w-8 h-8 text-green-600" />
              </div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  Generación completada
                </h3>
                <p className="text-gray-600">
                  {progress.completed} posts generados exitosamente
                  {progress.failed > 0 && `, ${progress.failed} errores`}
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="border-t border-gray-200 p-6 bg-gray-50">
          <div className="flex items-center justify-between">
            <div className="text-sm text-gray-600">
              {isGenerating && progress && (
                `Progreso: ${progress.completed + progress.failed} de ${progress.total}`
              )}
            </div>
            <div className="flex space-x-3">
              <button
                onClick={onClose}
                className="px-4 py-2 text-gray-600 hover:text-gray-800 transition-colors"
                disabled={isGenerating}
              >
                {progress && !isGenerating ? 'Cerrar' : 'Cancelar'}
              </button>
              {!isGenerating && !progress && (
                <button
                  onClick={generateBulkContent}
                  disabled={settings.topics.filter(t => t.trim()).length === 0 || !settings.author.trim()}
                  className="inline-flex items-center px-6 py-2 bg-electric-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                >
                  <SparklesIcon className="w-4 h-4 mr-2" />
                  Generar Posts
                </button>
              )}
              {progress && !isGenerating && (
                <button
                  onClick={handleComplete}
                  className="inline-flex items-center px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <CheckCircleIcon className="w-4 h-4 mr-2" />
                  Finalizar
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}