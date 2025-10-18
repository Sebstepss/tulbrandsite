'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../../contexts/AuthContext'
import {
  ArrowLeftIcon,
  ArchiveBoxIcon,
  ArrowUturnLeftIcon,
  EyeIcon
} from '@heroicons/react/24/outline'

interface Board {
  id: string
  title: string
  description?: string
  color: string
  archivedAt: string
  creator: {
    id: string
    name: string
    email: string
    avatar?: string
  }
  assignments: Array<{
    id: string
    role: string
    user: {
      id: string
      name: string
      email: string
      avatar?: string
      role: string
    }
  }>
  _count: {
    tasks: number
  }
}

export default function ArchivePage() {
  const { user } = useAuth()
  const router = useRouter()
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchArchivedBoards()
  }, [])

  const fetchArchivedBoards = async () => {
    try {
      const response = await fetch('/api/admin/boards/archived')
      const data = await response.json()

      if (response.ok) {
        setBoards(data.boards)
      }
    } catch (error) {
      console.error('Error fetching archived boards:', error)
    } finally {
      setLoading(false)
    }
  }

  const restoreBoard = async (boardId: string) => {
    try {
      const response = await fetch(`/api/admin/boards/${boardId}/restore`, {
        method: 'PUT'
      })

      if (response.ok) {
        setBoards(boards.filter(board => board.id !== boardId))
      } else {
        const data = await response.json()
        alert(data.error || 'Error al restaurar el board')
      }
    } catch (error) {
      console.error('Error restoring board:', error)
      alert('Error al restaurar el board')
    }
  }

  const viewBoard = (board: Board) => {
    const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
    router.push(`/admin/workflow/${boardSlug}`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <button
          onClick={() => router.push('/admin/workflow')}
          className="text-gray-600 hover:text-gray-900 transition-colors flex items-center"
        >
          <ArrowLeftIcon className="w-4 h-4 mr-2" />
          Volver a Workflow
        </button>
      </div>

      <div className="flex items-center space-x-3">
        <ArchiveBoxIcon className="w-8 h-8 text-orange-500" />
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Archivo</h1>
          <p className="text-gray-600">Boards archivados - siguen siendo accesibles pero no aparecen en la vista principal</p>
        </div>
      </div>

      {boards.length === 0 ? (
        <div className="text-center py-12">
          <ArchiveBoxIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay boards archivados</h3>
          <p className="mt-1 text-sm text-gray-500">
            Los boards archivados aparecerán aquí.
          </p>
        </div>
      ) : (
        <div className="bg-white rounded-lg shadow-sm border overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Board
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Archivado el
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Tareas
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Miembros
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Creador
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Acciones
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {boards.map((board) => (
                <tr key={board.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div
                        className="w-4 h-4 rounded-full mr-3"
                        style={{ backgroundColor: board.color }}
                      ></div>
                      <div>
                        <div className="text-sm font-medium text-gray-900">
                          {board.title}
                        </div>
                        {board.description && (
                          <div className="text-sm text-gray-500 truncate max-w-xs">
                            {board.description}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(board.archivedAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {board._count.tasks}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex -space-x-2">
                      {board.assignments.slice(0, 3).map((assignment, index) => (
                        <div
                          key={assignment.id}
                          className="w-6 h-6 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-700 overflow-hidden"
                          style={{ zIndex: 3 - index }}
                        >
                          {assignment.user.avatar ? (
                            <img
                              src={assignment.user.avatar}
                              alt={assignment.user.name}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            assignment.user.name.charAt(0).toUpperCase()
                          )}
                        </div>
                      ))}
                      {board.assignments.length > 3 && (
                        <div className="w-6 h-6 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-500">
                          +{board.assignments.length - 3}
                        </div>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {board.creator.name}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => viewBoard(board)}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-blue-700 bg-blue-100 hover:bg-blue-200"
                      >
                        <EyeIcon className="w-3 h-3 mr-1" />
                        Ver
                      </button>
                      <button
                        onClick={() => restoreBoard(board.id)}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded text-green-700 bg-green-100 hover:bg-green-200"
                      >
                        <ArrowUturnLeftIcon className="w-3 h-3 mr-1" />
                        Desarchivar
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}