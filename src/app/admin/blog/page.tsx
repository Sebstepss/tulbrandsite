'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon, SparklesIcon } from '@heroicons/react/24/outline';
import { useToast } from '../../../contexts/ToastContext';
import BulkAIGenerator from '../../../components/admin/BulkAIGenerator';

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt?: string;
  content: string;
  image?: string;
  author: string;
  category: string;
  tags: string[];
  published: boolean;
  featured: boolean;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export default function BlogAdmin() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showBulkGenerator, setShowBulkGenerator] = useState(false);
  const { success, error: showError } = useToast();

  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    try {
      const response = await fetch('/api/admin/blog');
      if (response.ok) {
        const data = await response.json();
        setPosts(data.posts);
      } else {
        showError('Error al cargar', 'No se pudieron cargar los posts del blog');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este post?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/blog/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPosts(posts.filter(post => post.id !== id));
        success('Post eliminado', 'El post ha sido eliminado exitosamente');
      } else {
        showError('Error al eliminar', 'No se pudo eliminar el post');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  const togglePublished = async (id: string, published: boolean) => {
    try {
      const post = posts.find(p => p.id === id);
      if (!post) return;

      const response = await fetch(`/api/admin/blog/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...post,
          published: !published,
          publishedAt: !published ? new Date().toISOString() : null,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(posts.map(p => p.id === id ? data.post : p));
        success('Estado actualizado', `Post ${!published ? 'publicado' : 'despublicado'} exitosamente`);
      } else {
        showError('Error al actualizar', 'No se pudo actualizar el estado del post');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  const toggleFeatured = async (id: string, featured: boolean) => {
    try {
      const post = posts.find(p => p.id === id);
      if (!post) return;

      const response = await fetch(`/api/admin/blog/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...post,
          featured: !featured,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPosts(posts.map(p => p.id === id ? data.post : p));
        success('Destacado actualizado', `Post ${!featured ? 'marcado como destacado' : 'removido de destacados'}`);
      } else {
        showError('Error al actualizar', 'No se pudo actualizar el estado destacado');
      }
    } catch (error) {
      showError('Error de conexión', 'No se pudo conectar con el servidor');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Blog</h1>
          <p className="mt-2 text-gray-600">Gestiona tus artículos y publicaciones</p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={() => setShowBulkGenerator(true)}
            className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors flex items-center"
          >
            <SparklesIcon className="w-5 h-5 mr-2" />
            Generar con IA
          </button>
          <Link
            href="/admin/blog/new"
            className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Nuevo Post
          </Link>
        </div>
      </div>


      {posts.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📝</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay posts aún</h3>
          <p className="text-gray-600 mb-6">Comienza escribiendo tu primer artículo del blog.</p>
          <div className="flex space-x-3">
            <button
              onClick={() => setShowBulkGenerator(true)}
              className="bg-purple-600 text-white px-4 py-2 rounded-md hover:bg-purple-700 transition-colors inline-flex items-center"
            >
              <SparklesIcon className="w-5 h-5 mr-2" />
              Generar con IA
            </button>
            <Link
              href="/admin/blog/new"
              className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors inline-flex items-center"
            >
              <PlusIcon className="w-5 h-5 mr-2" />
              Nuevo Post
            </Link>
          </div>
        </div>
      ) : (
        <div className="bg-white shadow-sm rounded-lg overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Post
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Autor
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Categoría
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Estado
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Fecha
                </th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {posts.map((post) => (
                <tr key={post.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      {post.image && (
                        <div className="flex-shrink-0 h-12 w-12 mr-4">
                          <img
                            className="h-12 w-12 rounded object-cover"
                            src={post.image}
                            alt={post.title}
                          />
                        </div>
                      )}
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {post.title}
                        </div>
                        <div className="text-sm text-gray-500">
                          /{post.slug}
                        </div>
                        {post.featured && (
                          <span className="inline-flex mt-1 px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                            Destacado
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {post.author}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                      {post.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <button
                      onClick={() => togglePublished(post.id, post.published)}
                      className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                        post.published
                          ? 'bg-green-100 text-green-800'
                          : 'bg-gray-100 text-gray-800'
                      }`}
                    >
                      {post.published ? 'Publicado' : 'Borrador'}
                    </button>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {post.publishedAt
                      ? new Date(post.publishedAt).toLocaleDateString()
                      : new Date(post.createdAt).toLocaleDateString()
                    }
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end space-x-2">
                      <Link
                        href={`/blog/${post.slug}`}
                        className="text-gray-400 hover:text-blue-600"
                        title="Ver post"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/admin/blog/${post.id}`}
                        className="text-gray-400 hover:text-blue-600"
                        title="Editar"
                      >
                        <PencilIcon className="w-4 h-4" />
                      </Link>
                      <button
                        onClick={() => handleDelete(post.id)}
                        className="text-gray-400 hover:text-red-600"
                        title="Eliminar"
                      >
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <div className="bg-gray-50 px-6 py-3">
            <div className="flex justify-between items-center text-sm text-gray-600">
              <span>
                {posts.filter(p => p.published).length} publicados, {posts.filter(p => !p.published).length} borradores
              </span>
              <div className="flex space-x-4">
                <button
                  onClick={() => window.location.reload()}
                  className="text-blue-600 hover:text-blue-800"
                >
                  Actualizar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Bulk AI Generator Modal */}
      {showBulkGenerator && (
        <BulkAIGenerator
          onClose={() => setShowBulkGenerator(false)}
          onComplete={(results) => {
            setShowBulkGenerator(false);
            fetchPosts(); // Refresh the posts list
            success('Generación completada', `${results.filter(r => r.status === 'success').length} posts generados exitosamente`);
          }}
        />
      )}
    </div>
  );
}