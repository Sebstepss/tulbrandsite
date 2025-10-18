'use client'

import { useState, useRef, useEffect } from 'react'
import Link from 'next/link'
import Image from 'next/image'
import { useAuth } from '../contexts/AuthContext'
import {
  UserIcon,
  BellIcon,
  CogIcon,
  ArrowRightOnRectangleIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  DocumentTextIcon,
  EyeIcon
} from '@heroicons/react/24/outline'
import NotificationsDropdown from './NotificationsDropdown'

export default function UserNavigation() {
  const { user, logout, canAccessAdmin } = useAuth()
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false)
  const profileRef = useRef<HTMLDivElement>(null)
  const notificationsRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setIsProfileOpen(false)
      }
      if (notificationsRef.current && !notificationsRef.current.contains(event.target as Node)) {
        setIsNotificationsOpen(false)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => {
      document.removeEventListener('mousedown', handleClickOutside)
    }
  }, [])

  if (!user) {
    return null
  }

  const handleLogout = async () => {
    await logout()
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
    <div className="flex items-center space-x-4">
      {/* Notifications */}
      <div className="relative" ref={notificationsRef}>
        <button
          onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
          className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-full transition-colors relative"
        >
          <BellIcon className="h-6 w-6" />
          <span className="absolute top-0 right-0 h-2 w-2 bg-red-500 rounded-full"></span>
        </button>

        {isNotificationsOpen && (
          <div className="absolute right-0 mt-2 w-80 z-50">
            <NotificationsDropdown onClose={() => setIsNotificationsOpen(false)} />
          </div>
        )}
      </div>

      {/* User Profile */}
      <div className="relative" ref={profileRef}>
        <button
          onClick={() => setIsProfileOpen(!isProfileOpen)}
          className="flex items-center space-x-3 p-2 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex-shrink-0">
            {user.avatar ? (
              <div className="w-10 h-10 relative overflow-hidden" style={{borderRadius: '50%'}}>
                <Image
                  src={user.avatar}
                  alt={user.name}
                  fill
                  className="object-cover"
                  style={{
                    clipPath: 'circle(50% at 50% 50%)'
                  }}
                />
              </div>
            ) : (
              <div className="w-10 h-10 bg-gray-200 flex items-center justify-center" style={{borderRadius: '50%'}}>
                <UserIcon className="w-6 h-6 text-gray-500" />
              </div>
            )}
          </div>
          <div className="hidden md:block text-left">
            <div className="text-sm font-medium text-gray-900">{user.name}</div>
            <div className="text-xs text-gray-500">{user.email}</div>
          </div>
        </button>

        {isProfileOpen && (
          <div className="absolute right-0 mt-2 w-80 bg-white rounded-lg shadow-lg border border-gray-200 py-2 z-50">
            {/* User Info Header */}
            <div className="px-4 py-3 border-b border-gray-200">
              <div className="flex items-center space-x-3">
                <div className="flex-shrink-0">
                  {user.avatar ? (
                    <div className="w-12 h-12 relative overflow-hidden" style={{borderRadius: '50%'}}>
                      <Image
                        src={user.avatar}
                        alt={user.name}
                        fill
                        className="object-cover"
                        style={{
                          clipPath: 'circle(50% at 50% 50%)'
                        }}
                      />
                    </div>
                  ) : (
                    <div className="w-12 h-12 bg-gray-200 flex items-center justify-center" style={{borderRadius: '50%'}}>
                      <UserIcon className="w-8 h-8 text-gray-500" />
                    </div>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-gray-900 truncate">
                    {user.name}
                  </div>
                  <div className="text-sm text-gray-500 truncate">{user.email}</div>
                  {user.title && (
                    <div className="text-xs text-gray-400 truncate">{user.title}</div>
                  )}
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getRoleBadgeColor(user.role)} mt-1`}>
                    {getRoleText(user.role)}
                  </span>
                </div>
              </div>
            </div>

            {/* Menu Items */}
            <div className="py-1">
              <Link
                href="/dashboard"
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsProfileOpen(false)}
              >
                <UserCircleIcon className="w-4 h-4 mr-3" />
                Mi Perfil
              </Link>

              {user.username && user.isPublic && (
                <Link
                  href={`/profile/${user.username}`}
                  className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  onClick={() => setIsProfileOpen(false)}
                >
                  <EyeIcon className="w-4 h-4 mr-3" />
                  Ver Perfil Público
                </Link>
              )}

              <Link
                href="/settings"
                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                onClick={() => setIsProfileOpen(false)}
              >
                <CogIcon className="w-4 h-4 mr-3" />
                Configuración
              </Link>

              {canAccessAdmin() && (
                <>
                  <div className="border-t border-gray-200 my-1"></div>
                  <Link
                    href="/admin"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    onClick={() => setIsProfileOpen(false)}
                  >
                    <ShieldCheckIcon className="w-4 h-4 mr-3" />
                    Panel Admin
                  </Link>
                </>
              )}

              <div className="border-t border-gray-200 my-1"></div>
              <button
                onClick={handleLogout}
                className="flex items-center w-full px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
              >
                <ArrowRightOnRectangleIcon className="w-4 h-4 mr-3" />
                Cerrar Sesión
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}