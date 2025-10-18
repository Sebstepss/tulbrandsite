'use client'

import { useState, useEffect } from 'react'
import {
  CalendarIcon,
  ClockIcon,
  ChatBubbleLeftIcon,
  PaperClipIcon,
  UserIcon,
  TagIcon
} from '@heroicons/react/24/outline'

interface Task {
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
}

interface TaskCardProps {
  task: Task
  onUpdate: () => void
  boardUsers?: Array<{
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

export default function TaskCard({ task, onUpdate, boardUsers }: TaskCardProps) {
  const [showDetails, setShowDetails] = useState(false)

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800 border-red-200'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'LOW':
        return 'bg-green-100 text-green-800 border-green-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const getPriorityLabel = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'Alta'
      case 'MEDIUM':
        return 'Media'
      case 'LOW':
        return 'Baja'
      default:
        return priority
    }
  }

  const formatDate = (dateString?: string) => {
    if (!dateString) return null
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit'
    })
  }

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date()
  }

  return (
    <>
      <div
        onClick={() => setShowDetails(true)}
        className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all cursor-pointer group"
      >
        {/* Priority Badge */}
        <div className="flex items-center justify-between mb-3">
          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
            {getPriorityLabel(task.priority)}
          </span>
          {task.dueDate && (
            <div className={`flex items-center text-xs ${isOverdue(task.dueDate) ? 'text-red-600' : 'text-gray-500'}`}>
              <CalendarIcon className="w-3 h-3 mr-1" />
              {formatDate(task.dueDate)}
            </div>
          )}
        </div>

        {/* Task Title */}
        <h4 className="font-medium text-gray-900 mb-2 line-clamp-2 group-hover:text-electric-blue transition-colors">
          {task.title}
        </h4>

        {/* Task Description */}
        {task.description && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {task.description}
          </p>
        )}

        {/* Tags */}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mb-3">
            {task.tags.slice(0, 3).map((tag, index) => (
              <span
                key={index}
                className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
              >
                <TagIcon className="w-3 h-3 mr-1" />
                {tag}
              </span>
            ))}
            {task.tags.length > 3 && (
              <span className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-500">
                +{task.tags.length - 3}
              </span>
            )}
          </div>
        )}

        {/* Time Tracking */}
        {(task.estimatedHours || task.actualHours) && (
          <div className="flex items-center text-xs text-gray-500 mb-3">
            <ClockIcon className="w-3 h-3 mr-1" />
            {task.actualHours && task.estimatedHours ? (
              <span>{task.actualHours}h / {task.estimatedHours}h</span>
            ) : task.estimatedHours ? (
              <span>{task.estimatedHours}h estimadas</span>
            ) : (
              <span>{task.actualHours}h trabajadas</span>
            )}
          </div>
        )}

        {/* Footer */}
        <div className="flex items-center justify-between">
          {/* Assignee */}
          <div className="flex items-center">
            {task.assignee ? (
              <div className="flex items-center group-hover:bg-gray-100 px-2 py-1 rounded-md transition-colors cursor-pointer">
                {task.assignee.avatar ? (
                  <img
                    src={task.assignee.avatar}
                    alt={task.assignee.name}
                    className="w-6 h-6 rounded-full"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center">
                    <span className="text-xs font-medium text-gray-600">
                      {task.assignee.name.charAt(0).toUpperCase()}
                    </span>
                  </div>
                )}
                <span className="ml-2 text-xs text-gray-600">
                  {task.assignee.name}
                </span>
              </div>
            ) : (
              <div className="flex items-center text-xs text-gray-400 group-hover:bg-gray-100 px-2 py-1 rounded-md transition-colors cursor-pointer">
                <UserIcon className="w-4 h-4 mr-1" />
                Sin asignar
              </div>
            )}
          </div>

          {/* Counters */}
          <div className="flex items-center space-x-2">
            {task._count.comments > 0 && (
              <div className="flex items-center text-xs text-gray-500">
                <ChatBubbleLeftIcon className="w-3 h-3 mr-1" />
                {task._count.comments}
              </div>
            )}
            {task._count.subtasks > 0 && (
              <div className="flex items-center text-xs text-gray-500">
                <PaperClipIcon className="w-3 h-3 mr-1" />
                {task._count.subtasks}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Task Details Modal */}
      {showDetails && (
        <TaskDetailsModal
          task={task}
          onClose={() => setShowDetails(false)}
          onUpdate={onUpdate}
          boardUsers={boardUsers}
        />
      )}
    </>
  )
}

// Task Details Modal Component
function TaskDetailsModal({
  task,
  onClose,
  onUpdate,
  boardUsers
}: {
  task: Task
  onClose: () => void
  onUpdate: () => void
  boardUsers?: Array<{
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
}) {
  const [isEditing, setIsEditing] = useState(false)
  const [showAssignModal, setShowAssignModal] = useState(false)
  const [formData, setFormData] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    estimatedHours: task.estimatedHours || ''
  })

  // Handle task assignment
  const handleAssignTask = async (userId: string | null) => {
    try {
      const url = userId
        ? `/api/admin/tasks/${task.id}/assign`
        : `/api/admin/tasks/${task.id}/assign`

      const response = await fetch(url, {
        method: userId ? 'POST' : 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        ...(userId && { body: JSON.stringify({ assigneeId: userId }) })
      })

      if (response.ok) {
        onUpdate()
        setShowAssignModal(false)
      } else {
        console.error('Failed to assign task')
      }
    } catch (error) {
      console.error('Error assigning task:', error)
    }
  }

  const handleSave = async () => {
    try {
      const response = await fetch(`/api/admin/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...formData,
          estimatedHours: formData.estimatedHours ? Number(formData.estimatedHours) : null,
          dueDate: formData.dueDate || null
        })
      })

      if (response.ok) {
        setIsEditing(false)
        onUpdate()
      } else {
        console.error('Failed to update task')
      }
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleDelete = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/tasks/${task.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        onUpdate()
        onClose()
      } else {
        console.error('Failed to delete task')
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-xl font-semibold text-gray-900">
            {isEditing ? 'Editar Tarea' : 'Detalles de Tarea'}
          </h2>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="px-3 py-1 text-sm text-electric-blue border border-electric-blue rounded-md hover:bg-electric-blue hover:text-white transition-colors"
            >
              {isEditing ? 'Cancelar' : 'Editar'}
            </button>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600"
            >
              ✕
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {isEditing ? (
            <>
              {/* Edit Form */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Título
                </label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>
                <textarea
                  rows={4}
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Prioridad
                  </label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  >
                    <option value="LOW">Baja</option>
                    <option value="MEDIUM">Media</option>
                    <option value="HIGH">Alta</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha límite
                  </label>
                  <input
                    type="date"
                    value={formData.dueDate}
                    onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Horas estimadas
                </label>
                <input
                  type="number"
                  value={formData.estimatedHours}
                  onChange={(e) => setFormData({ ...formData, estimatedHours: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
                  placeholder="0"
                />
              </div>

              <div className="flex justify-between">
                <button
                  onClick={handleDelete}
                  className="px-4 py-2 text-red-600 border border-red-300 rounded-md hover:bg-red-50 transition-colors"
                >
                  Eliminar Tarea
                </button>
                <button
                  onClick={handleSave}
                  className="px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors"
                >
                  Guardar Cambios
                </button>
              </div>
            </>
          ) : (
            <>
              {/* View Mode */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  {task.title}
                </h3>
                {task.description && (
                  <p className="text-gray-600">{task.description}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Prioridad
                  </label>
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${task.priority === 'HIGH' ? 'bg-red-100 text-red-800 border-red-200' : task.priority === 'MEDIUM' ? 'bg-yellow-100 text-yellow-800 border-yellow-200' : 'bg-green-100 text-green-800 border-green-200'}`}>
                    {task.priority === 'HIGH' ? 'Alta' : task.priority === 'MEDIUM' ? 'Media' : 'Baja'}
                  </span>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Creado por
                  </label>
                  <div className="flex items-center">
                    {task.creator.avatar ? (
                      <img
                        src={task.creator.avatar}
                        alt={task.creator.name}
                        className="w-6 h-6 rounded-full mr-2"
                      />
                    ) : (
                      <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center mr-2">
                        <span className="text-xs font-medium text-gray-600">
                          {task.creator.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    <span className="text-sm text-gray-600">{task.creator.name}</span>
                  </div>
                </div>
              </div>

              {(task.dueDate || task.estimatedHours) && (
                <div className="grid grid-cols-2 gap-4">
                  {task.dueDate && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Fecha límite
                      </label>
                      <div className="flex items-center text-sm text-gray-600">
                        <CalendarIcon className="w-4 h-4 mr-2" />
                        {new Date(task.dueDate).toLocaleDateString('es-ES')}
                      </div>
                    </div>
                  )}

                  {task.estimatedHours && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Tiempo estimado
                      </label>
                      <div className="flex items-center text-sm text-gray-600">
                        <ClockIcon className="w-4 h-4 mr-2" />
                        {task.estimatedHours}h
                      </div>
                    </div>
                  )}
                </div>
              )}

              {task.tags.length > 0 && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Etiquetas
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {task.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}