'use client';

import { useState } from 'react';
import { ArrowLeftIcon, EyeIcon, PhotoIcon, SparklesIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import Image from 'next/image';
import RichTextEditor from './RichTextEditor';
import MediaPicker from './MediaPicker';
import AIContentGenerator from './AIContentGenerator';
import PexelsImageSelector from './PexelsImageSelector';

interface BlogFormData {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  image: string;
  author: string;
  category: string;
  tags: string;
  published: boolean;
  featured: boolean;
  publishedAt: string;

  // SEO fields
  metaTitle: string;
  metaDescription: string;
  metaKeywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  twitterTitle: string;
  twitterDescription: string;
  twitterImage: string;
  readingTime: string;
}

interface ModernBlogFormProps {
  initialData?: Partial<BlogFormData>;
  onSubmit: (data: BlogFormData) => Promise<void>;
  loading: boolean;
  isEdit?: boolean;
}

export default function ModernBlogForm({
  initialData = {},
  onSubmit,
  loading,
  isEdit = false
}: ModernBlogFormProps) {
  const [formData, setFormData] = useState<BlogFormData>({
    title: '',
    slug: '',
    excerpt: '',
    content: '',
    image: '',
    author: '',
    category: '',
    tags: '',
    published: false,
    featured: false,
    publishedAt: '',
    metaTitle: '',
    metaDescription: '',
    metaKeywords: '',
    canonicalUrl: '',
    ogTitle: '',
    ogDescription: '',
    ogImage: '',
    twitterTitle: '',
    twitterDescription: '',
    twitterImage: '',
    readingTime: '',
    ...initialData
  });

  const [activeTab, setActiveTab] = useState<'content' | 'seo'>('content');
  const [showImagePicker, setShowImagePicker] = useState(false);
  const [showContentImagePicker, setShowContentImagePicker] = useState(false);
  const [imagePickerTarget, setImagePickerTarget] = useState<'featured' | 'content'>('featured');
  const [showAIGenerator, setShowAIGenerator] = useState(false);
  const [showPexelsSelector, setShowPexelsSelector] = useState(false);
  const [pexelsQuery, setPexelsQuery] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    const checked = (e.target as HTMLInputElement).checked;

    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    // Auto-generate slug from title
    if (name === 'title' && !formData.slug) {
      const slug = value.toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)+/g, '');
      setFormData(prev => ({
        ...prev,
        slug
      }));
    }
  };

  const handleContentChange = (content: string) => {
    setFormData(prev => ({
      ...prev,
      content
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await onSubmit(formData);
  };

  const handleImageSelect = (imageUrl: string, imageName: string) => {
    if (imagePickerTarget === 'featured') {
      setFormData(prev => ({
        ...prev,
        image: imageUrl
      }));
    } else {
      // Insert image into content
      const imageHtml = `<figure class="my-6">
        <img src="${imageUrl}" alt="${imageName}" class="w-full h-auto rounded-lg shadow-md" />
        <figcaption class="text-sm text-gray-600 text-center mt-2 italic">${imageName}</figcaption>
      </figure>`;

      setFormData(prev => ({
        ...prev,
        content: prev.content + imageHtml
      }));
    }
    setShowImagePicker(false);
    setShowContentImagePicker(false);
  };

  const handlePexelsImageSelect = (imageUrl: string, photographer: string, photographerUrl: string) => {
    if (imagePickerTarget === 'featured') {
      setFormData(prev => ({
        ...prev,
        image: imageUrl
      }));
    } else {
      // Insert image into content with Pexels attribution
      const imageHtml = `<figure class="my-6">
        <img src="${imageUrl}" alt="Imagen relacionada con ${formData.title || 'el artículo'}" class="w-full h-auto rounded-lg shadow-md" />
        <figcaption class="text-sm text-gray-600 text-center mt-2 italic">
          Foto por <a href="${photographerUrl}" target="_blank" rel="noopener" class="text-blue-600 hover:underline">${photographer}</a> en <a href="https://www.pexels.com/" target="_blank" rel="noopener" class="text-blue-600 hover:underline">Pexels</a>
        </figcaption>
      </figure>`;

      setFormData(prev => ({
        ...prev,
        content: prev.content + imageHtml
      }));
    }

    setShowPexelsSelector(false);
  };

  const openPexelsSelector = (target: 'featured' | 'content') => {
    setImagePickerTarget(target);
    // Generate search query based on title or category
    const query = formData.title || formData.category || 'business technology';
    setPexelsQuery(query);
    setShowPexelsSelector(true);
  };

  const handleOpenImagePicker = (target: 'featured' | 'content') => {
    setImagePickerTarget(target);
    if (target === 'featured') {
      setShowImagePicker(true);
    } else {
      setShowContentImagePicker(true);
    }
  };

  const handlePreview = () => {
    if (formData.slug) {
      window.open(`/blog/${formData.slug}`, '_blank');
    }
  };

  const generateMetaFromContent = () => {
    if (!formData.metaTitle && formData.title) {
      setFormData(prev => ({ ...prev, metaTitle: formData.title }));
    }
    if (!formData.metaDescription && formData.excerpt) {
      setFormData(prev => ({ ...prev, metaDescription: formData.excerpt }));
    }
    if (!formData.ogTitle && formData.title) {
      setFormData(prev => ({ ...prev, ogTitle: formData.title }));
    }
    if (!formData.ogDescription && formData.excerpt) {
      setFormData(prev => ({ ...prev, ogDescription: formData.excerpt }));
    }
    if (!formData.ogImage && formData.image) {
      setFormData(prev => ({ ...prev, ogImage: formData.image }));
    }
  };

  const handleAIContentGenerated = (aiContent: any) => {
    setFormData(prev => ({
      ...prev,
      title: aiContent.title || prev.title,
      slug: aiContent.slug || prev.slug,
      excerpt: aiContent.excerpt || prev.excerpt,
      content: aiContent.content || prev.content,
      category: aiContent.category || prev.category,
      tags: Array.isArray(aiContent.tags) ? aiContent.tags.join(', ') : prev.tags,
      metaTitle: aiContent.metaTitle || prev.metaTitle,
      metaDescription: aiContent.metaDescription || prev.metaDescription,
      // Auto-select image from Pexels if provided by AI
      image: aiContent.image || prev.image,
      metaKeywords: Array.isArray(aiContent.metaKeywords) ? aiContent.metaKeywords.join(', ') : prev.metaKeywords,
      readingTime: aiContent.readingTime ? aiContent.readingTime.toString() : prev.readingTime
    }));
    setShowAIGenerator(false);
  };

  return (
    <div className="max-w-7xl mx-auto">
      {/* Modern Header */}
      <div className="bg-gradient-to-r from-electric-blue to-blue-600 rounded-2xl p-8 mb-8 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-6">
            <Link
              href="/admin/blog"
              className="inline-flex items-center text-white/80 hover:text-white transition-colors"
            >
              <ArrowLeftIcon className="w-5 h-5 mr-2" />
              Volver al Blog
            </Link>
            <div className="border-l border-white/20 pl-6">
              <h1 className="text-3xl font-bold flex items-center">
                <SparklesIcon className="w-8 h-8 mr-3" />
                {isEdit ? 'Editar Post' : 'Crear Nuevo Post'}
              </h1>
              <p className="text-white/80 mt-2">
                {isEdit ? 'Modifica tu artículo del blog' : 'Comparte tus ideas con el mundo'}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button
              type="button"
              onClick={() => setShowAIGenerator(true)}
              className="inline-flex items-center px-4 py-2 bg-purple-600 hover:bg-purple-700 rounded-lg text-white transition-colors"
            >
              <SparklesIcon className="w-4 h-4 mr-2" />
              Generar con IA
            </button>
            {formData.slug && (
              <button
                type="button"
                onClick={handlePreview}
                className="inline-flex items-center px-4 py-2 bg-white/20 backdrop-blur-sm rounded-lg text-white hover:bg-white/30 transition-colors"
              >
                <EyeIcon className="w-4 h-4 mr-2" />
                Vista Previa
              </button>
            )}
          </div>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 xl:grid-cols-4 gap-8">
          {/* Main Content - 3/4 width */}
          <div className="xl:col-span-3 space-y-8">
            {/* Content Card */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              {/* Tabs */}
              <div className="border-b border-gray-200 bg-gray-50/50">
                <nav className="flex space-x-8 px-6">
                  <button
                    type="button"
                    onClick={() => setActiveTab('content')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'content'
                        ? 'border-electric-blue text-electric-blue'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    📝 Contenido
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveTab('seo')}
                    className={`py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                      activeTab === 'seo'
                        ? 'border-electric-blue text-electric-blue'
                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    🚀 SEO & Metadata
                  </button>
                </nav>
              </div>

              <div className="p-6">
                {/* Content Tab */}
                {activeTab === 'content' && (
                  <div className="space-y-6">
                    {/* Title */}
                    <div className="space-y-2">
                      <label htmlFor="title" className="block text-sm font-semibold text-gray-900">
                        Título del Post *
                      </label>
                      <input
                        type="text"
                        id="title"
                        name="title"
                        required
                        value={formData.title}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 text-lg border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                        placeholder="Escribe un título irresistible..."
                      />
                    </div>

                    {/* Slug */}
                    <div className="space-y-2">
                      <label htmlFor="slug" className="block text-sm font-semibold text-gray-900">
                        URL del Post
                      </label>
                      <div className="flex items-center">
                        <span className="text-sm text-gray-500 mr-2">/news/</span>
                        <input
                          type="text"
                          id="slug"
                          name="slug"
                          value={formData.slug}
                          onChange={handleInputChange}
                          className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                          placeholder="url-del-post"
                        />
                      </div>
                      <p className="text-sm text-gray-500">
                        Se genera automáticamente del título si se deja vacío
                      </p>
                    </div>

                    {/* Excerpt */}
                    <div className="space-y-2">
                      <label htmlFor="excerpt" className="block text-sm font-semibold text-gray-900">
                        Extracto
                      </label>
                      <textarea
                        id="excerpt"
                        name="excerpt"
                        rows={3}
                        value={formData.excerpt}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors resize-none"
                        placeholder="Breve descripción que aparecerá en las tarjetas de preview..."
                      />
                    </div>

                    {/* Rich Text Content */}
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-900">
                        Contenido del Post *
                      </label>
                      <RichTextEditor
                        value={formData.content}
                        onChange={handleContentChange}
                        onImageInsert={() => handleOpenImagePicker('content')}
                        placeholder="Comienza a escribir tu post aquí... Usa la barra de herramientas para dar formato al texto."
                        className="min-h-[400px]"
                      />
                    </div>
                  </div>
                )}

                {/* SEO Tab */}
                {activeTab === 'seo' && (
                  <div className="space-y-6">
                    {/* Auto-generate button */}
                    <div className="bg-blue-50 border border-blue-200 rounded-xl p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h3 className="text-sm font-semibold text-blue-900">Generación Automática</h3>
                          <p className="text-sm text-blue-700 mt-1">
                            Rellena automáticamente los campos SEO basándose en el contenido
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={generateMetaFromContent}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
                        >
                          ✨ Generar
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      {/* Meta Title */}
                      <div className="space-y-2">
                        <label htmlFor="metaTitle" className="block text-sm font-semibold text-gray-900">
                          Meta Título
                        </label>
                        <input
                          type="text"
                          id="metaTitle"
                          name="metaTitle"
                          value={formData.metaTitle}
                          onChange={handleInputChange}
                          className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                          placeholder="Título optimizado para SEO (60 chars máx)"
                        />
                        <p className="text-xs text-gray-500">
                          {formData.metaTitle.length}/60 caracteres
                        </p>
                      </div>

                      {/* Reading Time */}
                      <div className="space-y-2">
                        <label htmlFor="readingTime" className="block text-sm font-semibold text-gray-900">
                          Tiempo de Lectura
                        </label>
                        <div className="flex items-center">
                          <input
                            type="number"
                            id="readingTime"
                            name="readingTime"
                            value={formData.readingTime}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                            placeholder="5"
                          />
                          <span className="ml-3 text-sm text-gray-500">minutos</span>
                        </div>
                      </div>
                    </div>

                    {/* Meta Description */}
                    <div className="space-y-2">
                      <label htmlFor="metaDescription" className="block text-sm font-semibold text-gray-900">
                        Meta Descripción
                      </label>
                      <textarea
                        id="metaDescription"
                        name="metaDescription"
                        rows={3}
                        value={formData.metaDescription}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors resize-none"
                        placeholder="Descripción que aparecerá en los resultados de búsqueda..."
                      />
                      <p className="text-xs text-gray-500">
                        {formData.metaDescription.length}/160 caracteres recomendados
                      </p>
                    </div>

                    {/* Meta Keywords */}
                    <div className="space-y-2">
                      <label htmlFor="metaKeywords" className="block text-sm font-semibold text-gray-900">
                        Palabras Clave
                      </label>
                      <input
                        type="text"
                        id="metaKeywords"
                        name="metaKeywords"
                        value={formData.metaKeywords}
                        onChange={handleInputChange}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                        placeholder="marketing digital, seo, contenido, separadas por comas"
                      />
                    </div>

                    {/* Open Graph Section */}
                    <div className="border-t pt-6">
                      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                        📱 Redes Sociales (Open Graph)
                      </h3>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <label htmlFor="ogTitle" className="block text-sm font-semibold text-gray-900">
                              Título para Redes Sociales
                            </label>
                            <input
                              type="text"
                              id="ogTitle"
                              name="ogTitle"
                              value={formData.ogTitle}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                              placeholder="Título optimizado para compartir"
                            />
                          </div>
                          <div className="space-y-2">
                            <label htmlFor="ogImage" className="block text-sm font-semibold text-gray-900">
                              Imagen para Redes Sociales
                            </label>
                            <input
                              type="url"
                              id="ogImage"
                              name="ogImage"
                              value={formData.ogImage}
                              onChange={handleInputChange}
                              className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                              placeholder="URL de la imagen OG"
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <label htmlFor="ogDescription" className="block text-sm font-semibold text-gray-900">
                            Descripción para Redes Sociales
                          </label>
                          <textarea
                            id="ogDescription"
                            name="ogDescription"
                            rows={2}
                            value={formData.ogDescription}
                            onChange={handleInputChange}
                            className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors resize-none"
                            placeholder="Descripción atractiva para cuando se comparta en redes sociales"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - 1/4 width */}
          <div className="xl:col-span-1 space-y-6">
            {/* Featured Image */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <PhotoIcon className="w-5 h-5 mr-2" />
                Imagen Destacada
              </h3>

              {formData.image ? (
                <div className="space-y-3">
                  <div className="relative aspect-video rounded-xl overflow-hidden bg-gray-100">
                    <Image
                      src={formData.image}
                      alt="Featured image"
                      fill
                      className="object-cover"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenImagePicker('featured')}
                      className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                    >
                      Archivo
                    </button>
                    <button
                      type="button"
                      onClick={() => openPexelsSelector('featured')}
                      className="px-3 py-2 text-sm border border-orange-300 text-orange-600 rounded-lg hover:bg-orange-50 transition-colors"
                    >
                      Pexels
                    </button>
                    <button
                      type="button"
                      onClick={() => setFormData(prev => ({ ...prev, image: '' }))}
                      className="col-span-2 px-3 py-2 text-sm text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
                    >
                      Quitar
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => handleOpenImagePicker('featured')}
                    className="w-full aspect-video border-2 border-dashed border-gray-300 rounded-xl flex flex-col items-center justify-center hover:border-electric-blue hover:bg-blue-50 transition-colors group"
                  >
                    <PhotoIcon className="w-8 h-8 text-gray-400 group-hover:text-electric-blue mb-2" />
                    <span className="text-sm text-gray-600 group-hover:text-electric-blue font-medium">
                      Subir Archivo
                    </span>
                  </button>

                  <div className="text-center text-gray-500 text-sm">o</div>

                  <button
                    type="button"
                    onClick={() => openPexelsSelector('featured')}
                    className="w-full px-4 py-3 border-2 border-dashed border-orange-300 rounded-xl flex flex-col items-center justify-center hover:border-orange-500 hover:bg-orange-50 transition-colors group"
                  >
                    <svg className="w-8 h-8 text-orange-400 group-hover:text-orange-500 mb-2" fill="currentColor" viewBox="0 0 24 24">
                      <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                    </svg>
                    <span className="text-sm text-orange-600 group-hover:text-orange-700 font-medium">
                      Buscar en Pexels
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Post Settings */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">⚙️ Configuración</h3>

              <div className="space-y-4">
                {/* Author */}
                <div className="space-y-2">
                  <label htmlFor="author" className="block text-sm font-semibold text-gray-900">
                    Autor *
                  </label>
                  <input
                    type="text"
                    id="author"
                    name="author"
                    required
                    value={formData.author}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                    placeholder="Tu nombre"
                  />
                </div>

                {/* Category */}
                <div className="space-y-2">
                  <label htmlFor="category" className="block text-sm font-semibold text-gray-900">
                    Categoría *
                  </label>
                  <input
                    type="text"
                    id="category"
                    name="category"
                    required
                    value={formData.category}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                    placeholder="Tecnología, Marketing, etc."
                  />
                </div>

                {/* Tags */}
                <div className="space-y-2">
                  <label htmlFor="tags" className="block text-sm font-semibold text-gray-900">
                    Etiquetas
                  </label>
                  <input
                    type="text"
                    id="tags"
                    name="tags"
                    value={formData.tags}
                    onChange={handleInputChange}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                    placeholder="tag1, tag2, tag3"
                  />
                  <p className="text-xs text-gray-500">Separadas por comas</p>
                </div>

                {/* Checkboxes */}
                <div className="space-y-3 pt-2">
                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="published"
                      name="published"
                      checked={formData.published}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-electric-blue focus:ring-electric-blue border-gray-300 rounded"
                    />
                    <label htmlFor="published" className="ml-3 text-sm font-medium text-gray-900">
                      🌐 Publicar inmediatamente
                    </label>
                  </div>

                  <div className="flex items-center">
                    <input
                      type="checkbox"
                      id="featured"
                      name="featured"
                      checked={formData.featured}
                      onChange={handleInputChange}
                      className="h-4 w-4 text-electric-blue focus:ring-electric-blue border-gray-300 rounded"
                    />
                    <label htmlFor="featured" className="ml-3 text-sm font-medium text-gray-900">
                      ⭐ Marcar como destacado
                    </label>
                  </div>
                </div>

                {/* Publish Date */}
                {formData.published && (
                  <div className="space-y-2 pt-2">
                    <label htmlFor="publishedAt" className="block text-sm font-semibold text-gray-900">
                      Fecha de Publicación
                    </label>
                    <input
                      type="datetime-local"
                      id="publishedAt"
                      name="publishedAt"
                      value={formData.publishedAt}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent transition-colors"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Submit Actions */}
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
              <div className="space-y-3">
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-electric-blue to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none font-semibold flex items-center justify-center"
                >
                  {loading ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                      {isEdit ? 'Actualizando...' : 'Creando...'}
                    </>
                  ) : (
                    <>
                      ✨ {isEdit ? 'Actualizar Post' : 'Crear Post'}
                    </>
                  )}
                </button>

                <Link
                  href="/admin/blog"
                  className="w-full block text-center border border-gray-300 text-gray-700 px-6 py-3 rounded-xl hover:bg-gray-50 transition-colors font-medium"
                >
                  Cancelar
                </Link>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Media Pickers */}
      <MediaPicker
        isOpen={showImagePicker}
        onClose={() => setShowImagePicker(false)}
        onSelect={handleImageSelect}
        title="Seleccionar Imagen Destacada"
        allowedTypes={['.jpg', '.jpeg', '.png', '.gif', '.webp']}
      />

      <MediaPicker
        isOpen={showContentImagePicker}
        onClose={() => setShowContentImagePicker(false)}
        onSelect={handleImageSelect}
        title="Seleccionar Imagen para Contenido"
        allowedTypes={['.jpg', '.jpeg', '.png', '.gif', '.webp']}
      />

      {/* AI Content Generator Modal */}
      {showAIGenerator && (
        <AIContentGenerator
          onContentGenerated={handleAIContentGenerated}
          onClose={() => setShowAIGenerator(false)}
        />
      )}

      {/* Pexels Image Selector */}
      <PexelsImageSelector
        isOpen={showPexelsSelector}
        onClose={() => setShowPexelsSelector(false)}
        onSelect={handlePexelsImageSelect}
        initialQuery={pexelsQuery}
      />
    </div>
  );
}