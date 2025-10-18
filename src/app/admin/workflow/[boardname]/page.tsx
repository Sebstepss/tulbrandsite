'use client'

import { useState, useEffect } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuth } from '../../../../contexts/AuthContext'
import BoardView from '../../../../components/BoardView'
import {
  ArrowLeftIcon,
  Squares2X2Icon,
  ListBulletIcon,
  CalendarIcon
} from '@heroicons/react/24/outline'

interface Board {
  id: string
  title: string
  description?: string
  color: string
  icon?: string
  isActive: boolean
  createdAt: string
  updatedAt: string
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

const viewTypes = [
  { id: 'kanban', name: 'Kanban', icon: Squares2X2Icon },
  { id: 'list', name: 'Lista', icon: ListBulletIcon },
  { id: 'calendar', name: 'Calendar', icon: CalendarIcon }
]

export default function BoardDetailPage() {
  const { user } = useAuth()
  const router = useRouter()
  const params = useParams()
  const boardname = params.boardname as string

  const [board, setBoard] = useState<Board | null>(null)
  const [loading, setLoading] = useState(true)
  const [currentView, setCurrentView] = useState('kanban')
  const [error, setError] = useState('')

  useEffect(() => {
    if (boardname) {
      fetchBoardBySlug()
    }
  }, [boardname])

  const fetchBoardBySlug = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/boards/slug/${encodeURIComponent(boardname)}`)
      const data = await response.json()

      if (response.ok) {
        setBoard(data.board)
      } else {
        setError(data.error || 'Board no encontrado')
      }
    } catch (error) {
      console.error('Error fetching board:', error)
      setError('Error al cargar el board')
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue"></div>
      </div>
    )
  }

  if (error || !board) {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-4">
          <button
            onClick={() => router.push('/admin/workflow')}
            className="text-gray-600 hover:text-gray-900 transition-colors flex items-center"
          >
            <ArrowLeftIcon className="w-4 h-4 mr-2" />
            Volver a Workflow
          </button>
        </div>

        <div className="bg-white rounded-lg shadow-sm border min-h-96 flex items-center justify-center">
          <div className="text-center">
            <div className="text-red-500 text-lg mb-2">⚠️</div>
            <p className="text-gray-600">{error}</p>
            <button
              onClick={fetchBoardBySlug}
              className="mt-4 px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              Reintentar
            </button>
          </div>
        </div>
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

      {/* Board header with view toggle */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0 bg-white p-4 rounded-lg shadow-sm border">
        <div className="flex items-center space-x-3">
          <div
            className="w-4 h-4 rounded"
            style={{ backgroundColor: board.color }}
          ></div>
          <h1 className="text-2xl font-bold text-gray-900">{board.title}</h1>
        </div>

        {/* View toggle */}
        <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
          {viewTypes.map((view) => {
            const IconComponent = view.icon
            return (
              <button
                key={view.id}
                onClick={() => setCurrentView(view.id)}
                className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                  currentView === view.id
                    ? 'bg-white text-electric-blue shadow-sm'
                    : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                <IconComponent className="w-4 h-4 mr-2" />
                {view.name}
              </button>
            )
          })}
        </div>
      </div>

      {/* Board description */}
      {board.description && (
        <div className="bg-white p-4 rounded-lg shadow-sm border">
          <p className="text-gray-600">{board.description}</p>
        </div>
      )}

      {/* Board stats */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-gray-900">{board._count.tasks}</div>
          <div className="text-sm text-gray-500">Tareas</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-gray-900">{board.assignments.length}</div>
          <div className="text-sm text-gray-500">Miembros del equipo</div>
        </div>
        <div className="bg-white p-4 rounded-lg shadow-sm border text-center">
          <div className="text-2xl font-bold text-gray-900">
            {new Date(board.updatedAt).toLocaleDateString()}
          </div>
          <div className="text-sm text-gray-500">Última actualización</div>
        </div>
      </div>

      {/* Board content */}
      <BoardView boardId={board.id} viewType={currentView} />
    </div>
  )
}