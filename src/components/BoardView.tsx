'use client'

import { useState, useEffect } from 'react'
import KanbanView from './KanbanView'
import ListView from './ListView'
import CalendarView from './CalendarView'

interface BoardViewProps {
  boardId: string
  viewType: string
}

interface BoardData {
  id: string
  title: string
  description?: string
  color: string
  statuses: Array<{
    id: string
    name: string
    color: string
    order: number
    tasks: Array<{
      id: string
      title: string
      description?: string
      priority: string
      dueDate?: string
      startDate?: string
      estimatedHours?: number
      actualHours?: number
      tags: string[]
      position: number
      assignee?: {
        id: string
        name: string
        email: string
        avatar?: string
      }
      creator: {
        id: string
        name: string
        email: string
        avatar?: string
      }
      _count: {
        comments: number
        subtasks: number
      }
    }>
  }>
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
}

export default function BoardView({ boardId, viewType }: BoardViewProps) {
  const [boardData, setBoardData] = useState<BoardData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    fetchBoardData()
  }, [boardId])

  const fetchBoardData = async () => {
    try {
      setLoading(true)
      const response = await fetch(`/api/admin/boards/${boardId}`)
      const data = await response.json()

      if (response.ok) {
        setBoardData(data.board)
      } else {
        setError(data.error || 'Error al cargar el board')
      }
    } catch (error) {
      console.error('Error fetching board:', error)
      setError('Error al cargar el board')
    } finally {
      setLoading(false)
    }
  }

  const refreshBoard = () => {
    fetchBoardData()
  }

  if (loading) {
    return (
      <div className="bg-white rounded-lg shadow-sm border min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-electric-blue mx-auto"></div>
          <p className="mt-4 text-gray-600">Cargando board...</p>
        </div>
      </div>
    )
  }

  if (error || !boardData) {
    return (
      <div className="bg-white rounded-lg shadow-sm border min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="text-red-500 text-lg mb-2">⚠️</div>
          <p className="text-gray-600">{error || 'Board no encontrado'}</p>
          <button
            onClick={fetchBoardData}
            className="mt-4 px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            Reintentar
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="bg-white rounded-lg shadow-sm border min-h-96">
      {viewType === 'kanban' && (
        <KanbanView
          boardData={boardData}
          onRefresh={refreshBoard}
        />
      )}
      {viewType === 'list' && (
        <ListView
          boardData={boardData}
          onRefresh={refreshBoard}
        />
      )}
      {viewType === 'calendar' && (
        <CalendarView
          boardData={boardData}
          onRefresh={refreshBoard}
        />
      )}
    </div>
  )
}