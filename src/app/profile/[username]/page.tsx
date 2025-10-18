'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import Image from 'next/image'
import Link from 'next/link'
import Header from '../../../components/Header'
import Footer from '../../../components/Footer'

interface User {
  id: string
  name: string
  username: string
  avatar?: string
  bio?: string
  website?: string
  socialLinks?: any
  title?: string
  company?: string
  skills: string[]
  experience?: string
  createdAt: string
}

export default function ProfilePage() {
  const params = useParams()
  const username = params.username as string
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    if (username) {
      fetchProfile()
    }
  }, [username])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/profiles/${username}`)

      if (!response.ok) {
        if (response.status === 404) {
          setError('Perfil no encontrado o no público')
        } else {
          setError('Error al cargar el perfil')
        }
        return
      }

      const data = await response.json()
      setUser(data.user)
    } catch (error) {
      console.error('Error fetching profile:', error)
      setError('Error al cargar el perfil')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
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

  if (error || !user) {
    return (
      <>
        <Header />
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center">
            <div className="text-6xl text-gray-300 mb-4">😔</div>
            <h1 className="text-2xl font-bold text-gray-800 mb-2">
              {error || 'Perfil no encontrado'}
            </h1>
            <p className="text-gray-600 mb-6">
              Este perfil no existe o no está disponible públicamente.
            </p>
            <Link
              href="/"
              className="bg-indigo-600 text-white px-6 py-3 rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  return (
    <>
      <Header />
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        {/* Header */}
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
                    <span className="text-3xl text-gray-500">
                      {user.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
            </div>

            {/* Profile Info */}
            <div className="pt-20">
              <div className="sm:flex sm:items-center sm:justify-between">
                <div>
                  <h1 className="text-3xl font-bold text-gray-900">{user.name}</h1>
                  <p className="text-lg text-gray-600">@{user.username}</p>
                  {user.title && (
                    <p className="text-lg text-indigo-600 font-medium">{user.title}</p>
                  )}
                  {user.company && (
                    <p className="text-gray-600">{user.company}</p>
                  )}
                </div>

                {/* Social Links */}
                {user.socialLinks && (
                  <div className="mt-4 sm:mt-0 flex space-x-3">
                    {user.website && (
                      <a
                        href={user.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-gray-400 hover:text-gray-600 transition-colors"
                      >
                        <svg className="w-6 h-6" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z" clipRule="evenodd" />
                        </svg>
                      </a>
                    )}
                  </div>
                )}
              </div>

              {/* Bio */}
              {user.bio && (
                <div className="mt-6">
                  <p className="text-gray-700 text-lg leading-relaxed">{user.bio}</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Skills */}
          {user.skills && user.skills.length > 0 && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Habilidades</h2>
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

          {/* Experience */}
          {user.experience && (
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">Experiencia</h2>
              <p className="text-gray-700">{user.experience}</p>
            </div>
          )}

          {/* Info */}
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Información</h2>
            <div className="space-y-3">
              <div>
                <span className="text-sm font-medium text-gray-500">Miembro desde</span>
                <p className="text-gray-900">
                  {new Date(user.createdAt).toLocaleDateString('es-ES', {
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric'
                  })}
                </p>
              </div>
              {user.website && (
                <div>
                  <span className="text-sm font-medium text-gray-500">Sitio web</span>
                  <p>
                    <a
                      href={user.website}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-indigo-600 hover:text-indigo-700 break-all"
                    >
                      {user.website}
                    </a>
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