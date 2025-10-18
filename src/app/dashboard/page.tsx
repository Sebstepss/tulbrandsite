'use client'

import { useState } from 'react'
import { useAuth } from '../../contexts/AuthContext'
import Link from 'next/link'
import Image from 'next/image'
import Header from '../../components/Header'
import Footer from '../../components/Footer'
import {
  UserIcon,
  PencilIcon,
  EyeIcon,
  CogIcon,
  BellIcon,
  DocumentDuplicateIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline'

export default function Dashboard() {
  const { user, canAccessAdmin } = useAuth()

  if (!user) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Cargando perfil...</p>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  const getRoleText = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'Super Admin'
      case 'ADMIN':
        return 'Administrador'
      case 'EDITOR':
        return 'Editor'
      case 'WORKER':
        return 'Trabajador'
      case 'CLIENT':
        return 'Cliente'
      default:
        return 'Usuario'
    }
  }

  const getRoleBadgeColor = (role: string) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return 'bg-red-100 text-red-800'
      case 'ADMIN':
        return 'bg-purple-100 text-purple-800'
      case 'EDITOR':
        return 'bg-blue-100 text-blue-800'
      case 'WORKER':
        return 'bg-green-100 text-green-800'
      case 'CLIENT':
        return 'bg-yellow-100 text-yellow-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
      

        {/* Profile Card */}
        <div className="bg-white rounded-lg shadow-lg overflow-hidden mb-8">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 h-32 sm:h-40"></div>
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="absolute -top-16 left-6">
              <div className="relative w-32 h-32 border-4 border-white bg-white shadow-lg overflow-hidden" style={{borderRadius: '50%'}}>
                {user.avatar ? (
                  <Image
                    src={user.avatar}
                    alt={user.name}
                    fill
                    className="object-cover"
                    style={{
                      clipPath: 'circle(50% at 50% 50%)'
                    }}
                  />
                ) : (
                  <div className="w-full h-full bg-gray-200 flex items-center justify-center">
                    <UserIcon className="w-16 h-16 text-gray-500" />
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20">
              <div className="sm:flex sm:items-center sm:justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3">
                    <h2 className="text-2xl font-bold text-gray-900">{user.name}</h2>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                      {getRoleText(user.role)}
                    </span>
                  </div>
                  <p className="text-gray-600">{user.email}</p>
                  {user.username && (
                    <p className="text-gray-500">@{user.username}</p>
                  )}
                  {user.title && (
                    <p className="text-indigo-600 font-medium mt-1">{user.title}</p>
                  )}
                  {user.company && (
                    <p className="text-gray-600">{user.company}</p>
                  )}
                </div>

                <div className="mt-4 sm:mt-0 flex space-x-3">
                  <Link
                    href="/settings"
                    className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
                  >
                    <PencilIcon className="w-4 h-4 mr-2" />
                    Editar Perfil
                  </Link>
                  {user.username && user.isPublic && (
                    <Link
                      href={`/profile/${user.username}`}
                      target="_blank"
                      className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700"
                    >
                      <EyeIcon className="w-4 h-4 mr-2" />
                      Ver Perfil Público
                    </Link>
                  )}
                </div>
              </div>

              {/* Bio */}
              {user.bio && (
                <div className="mt-6">
                  <p className="text-gray-700">{user.bio}</p>
                </div>
              )}

              {/* Skills */}
              {user.skills && user.skills.length > 0 && (
                <div className="mt-6">
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Habilidades</h3>
                  <div className="flex flex-wrap gap-2">
                    {user.skills.map((skill, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Link
            href="/settings"
            className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-200"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <CogIcon className="h-8 w-8 text-gray-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Configuración</h3>
                <p className="text-sm text-gray-500">Actualiza tu perfil y preferencias</p>
              </div>
            </div>
          </Link>

          <Link
            href="/notifications"
            className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-200"
          >
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <BellIcon className="h-8 w-8 text-gray-600" />
              </div>
              <div className="ml-4">
                <h3 className="text-lg font-medium text-gray-900">Notificaciones</h3>
                <p className="text-sm text-gray-500">Gestiona tus notificaciones</p>
              </div>
            </div>
          </Link>

          {canAccessAdmin() && (
            <Link
              href="/admin"
              className="bg-white rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow border border-gray-200"
            >
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShieldCheckIcon className="h-8 w-8 text-gray-600" />
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-medium text-gray-900">Panel Admin</h3>
                  <p className="text-sm text-gray-500">Acceso al panel de administración</p>
                </div>
              </div>
            </Link>
          )}
        </div>

        {/* Account Info */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Información de la Cuenta</h3>
          </div>
          <div className="px-6 py-4 space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Estado</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                }`}>
                  {user.isActive ? 'Activa' : 'Inactiva'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Perfil Público</label>
                <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${
                  user.isPublic ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
                }`}>
                  {user.isPublic ? 'Público' : 'Privado'}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Miembro desde</label>
                <p className="text-sm text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              {user.lastLoginAt && (
                <div>
                  <label className="block text-sm font-medium text-gray-700">Último acceso</label>
                  <p className="text-sm text-gray-900">
                    {new Date(user.lastLoginAt).toLocaleDateString('es-ES', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      </div>
      <Footer />
    </>
  )
}