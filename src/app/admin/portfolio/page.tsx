'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { PlusIcon, EyeIcon, PencilIcon, TrashIcon } from '@heroicons/react/24/outline';

interface Portfolio {
  id: string;
  title: string;
  description: string;
  shortDesc?: string;
  client?: string;
  category: string;
  tags: string[];
  images: string[];
  url?: string;
  github?: string;
  featured: boolean;
  status: string;
  startDate?: string;
  endDate?: string;
  createdAt: string;
  updatedAt: string;
}

export default function PortfolioAdmin() {
  const [portfolio, setPortfolio] = useState<Portfolio[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchPortfolio();
  }, []);

  const fetchPortfolio = async () => {
    try {
      const response = await fetch('/api/admin/portfolio');
      if (response.ok) {
        const data = await response.json();
        setPortfolio(data.portfolio);
      } else {
        setError('Failed to fetch portfolio');
      }
    } catch (error) {
      setError('Network error');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('¿Estás seguro de que quieres eliminar este proyecto?')) {
      return;
    }

    try {
      const response = await fetch(`/api/admin/portfolio/${id}`, {
        method: 'DELETE',
      });

      if (response.ok) {
        setPortfolio(portfolio.filter(item => item.id !== id));
      } else {
        setError('Failed to delete portfolio item');
      }
    } catch (error) {
      setError('Network error');
    }
  };

  const toggleFeatured = async (id: string, featured: boolean) => {
    try {
      const item = portfolio.find(p => p.id === id);
      if (!item) return;

      const response = await fetch(`/api/admin/portfolio/${id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...item,
          featured: !featured,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setPortfolio(portfolio.map(p => p.id === id ? data.portfolio : p));
      }
    } catch (error) {
      setError('Failed to update portfolio item');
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
          <h1 className="text-3xl font-bold text-gray-900">Portafolio</h1>
          <p className="mt-2 text-gray-600">Gestiona tus proyectos y casos de estudio</p>
        </div>
        <Link
          href="/admin/portfolio/new"
          className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors flex items-center"
        >
          <PlusIcon className="w-5 h-5 mr-2" />
          Nuevo Proyecto
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-md mb-6">
          {error}
        </div>
      )}

      {portfolio.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-6xl mb-4">📁</div>
          <h3 className="text-lg font-medium text-gray-900 mb-2">No hay proyectos aún</h3>
          <p className="text-gray-600 mb-6">Comienza creando tu primer proyecto del portafolio.</p>
          <Link
            href="/admin/portfolio/new"
            className="bg-electric-blue text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors inline-flex items-center"
          >
            <PlusIcon className="w-5 h-5 mr-2" />
            Nuevo Proyecto
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {portfolio.map((item) => (
            <div key={item.id} className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow">
              {item.images.length > 0 && (
                <div className="h-48 bg-gray-200">
                  <img
                    src={item.images[0]}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
              )}

              <div className="p-6">
                <div className="flex items-center justify-between mb-2">
                  <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                    {item.category}
                  </span>
                  {item.featured && (
                    <span className="inline-flex px-2 py-1 text-xs font-semibold rounded-full bg-yellow-100 text-yellow-800">
                      Destacado
                    </span>
                  )}
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">{item.title}</h3>

                {item.client && (
                  <p className="text-sm text-gray-600 mb-2">Cliente: {item.client}</p>
                )}

                <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                  {item.shortDesc || item.description}
                </p>

                <div className="flex items-center justify-between">
                  <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                    item.status === 'COMPLETED' ? 'bg-green-100 text-green-800' :
                    item.status === 'IN_PROGRESS' ? 'bg-blue-100 text-blue-800' :
                    item.status === 'PLANNING' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {item.status === 'COMPLETED' ? 'Completado' :
                     item.status === 'IN_PROGRESS' ? 'En Progreso' :
                     item.status === 'PLANNING' ? 'Planificando' : 'En Pausa'}
                  </span>

                  <div className="flex space-x-2">
                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-blue-600"
                        title="Ver proyecto"
                      >
                        <EyeIcon className="w-4 h-4" />
                      </a>
                    )}

                    <Link
                      href={`/admin/portfolio/${item.id}`}
                      className="text-gray-400 hover:text-blue-600"
                      title="Editar"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </Link>

                    <button
                      onClick={() => handleDelete(item.id)}
                      className="text-gray-400 hover:text-red-600"
                      title="Eliminar"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => toggleFeatured(item.id, item.featured)}
                    className={`text-xs px-3 py-1 rounded-full transition-colors ${
                      item.featured
                        ? 'bg-yellow-100 text-yellow-800 hover:bg-yellow-200'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {item.featured ? 'Quitar destacado' : 'Marcar como destacado'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}