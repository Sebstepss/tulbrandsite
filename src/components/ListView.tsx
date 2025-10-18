'use client'

import { useState, useMemo } from 'react'
import {
  PlusIcon,
  AdjustmentsHorizontalIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  ClockIcon,
  UserIcon,
  TagIcon,
  ChatBubbleLeftIcon,
  PaperClipIcon,
  ChevronUpDownIcon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon
} from '@heroicons/react/24/outline'
import TaskCard from './TaskCard'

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

interface ListViewProps {
  boardData: BoardData
  onRefresh: () => void
}

type SortField = 'title' | 'priority' | 'dueDate' | 'status' | 'assignee' | 'created'
type SortOrder = 'asc' | 'desc'

export default function ListView({ boardData, onRefresh }: ListViewProps) {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedStatus, setSelectedStatus] = useState<string>('all')
  const [selectedPriority, setSelectedPriority] = useState<string>('all')
  const [selectedAssignee, setSelectedAssignee] = useState<string>('all')
  const [sortField, setSortField] = useState<SortField>('created')
  const [sortOrder, setSortOrder] = useState<SortOrder>('desc')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const [isCreatingTask, setIsCreatingTask] = useState(false)
  const [openTaskMenu, setOpenTaskMenu] = useState<string | null>(null)

  // Flatten all tasks from all statuses
  const allTasks = useMemo(() => {
    return boardData.statuses.flatMap(status =>
      status.tasks.map(task => ({
        ...task,
        status: status
      }))
    )
  }, [boardData.statuses])

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = allTasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (task.description?.toLowerCase().includes(searchTerm.toLowerCase()) ?? false)

      const matchesStatus = selectedStatus === 'all' || task.status.id === selectedStatus
      const matchesPriority = selectedPriority === 'all' || task.priority === selectedPriority
      const matchesAssignee = selectedAssignee === 'all' ||
                             (selectedAssignee === 'unassigned' && !task.assignee) ||
                             task.assignee?.id === selectedAssignee

      return matchesSearch && matchesStatus && matchesPriority && matchesAssignee
    })

    // Sort tasks
    filtered.sort((a, b) => {
      let comparison = 0

      switch (sortField) {
        case 'title':
          comparison = a.title.localeCompare(b.title)
          break
        case 'priority':
          const priorityOrder = { HIGH: 3, MEDIUM: 2, LOW: 1 }
          comparison = priorityOrder[a.priority as keyof typeof priorityOrder] -
                      priorityOrder[b.priority as keyof typeof priorityOrder]
          break
        case 'dueDate':
          const aDate = a.dueDate ? new Date(a.dueDate).getTime() : Infinity
          const bDate = b.dueDate ? new Date(b.dueDate).getTime() : Infinity
          comparison = aDate - bDate
          break
        case 'status':
          comparison = a.status.order - b.status.order
          break
        case 'assignee':
          const aAssignee = a.assignee?.name || 'Sin asignar'
          const bAssignee = b.assignee?.name || 'Sin asignar'
          comparison = aAssignee.localeCompare(bAssignee)
          break
        case 'created':
        default:
          comparison = a.position - b.position
          break
      }

      return sortOrder === 'asc' ? comparison : -comparison
    })

    return filtered
  }, [allTasks, searchTerm, selectedStatus, selectedPriority, selectedAssignee, sortField, sortOrder])

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')
    } else {
      setSortField(field)
      setSortOrder('asc')
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'bg-red-100 text-red-800'
      case 'MEDIUM':
        return 'bg-yellow-100 text-yellow-800'
      case 'LOW':
        return 'bg-green-100 text-green-800'
      default:
        return 'bg-gray-100 text-gray-800'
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
    if (!dateString) return '-'
    const date = new Date(dateString)
    return date.toLocaleDateString('es-ES', {
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    })
  }

  const isOverdue = (dueDate?: string) => {
    if (!dueDate) return false
    return new Date(dueDate) < new Date()
  }

  const createTask = async (taskData: any) => {
    try {
      const response = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...taskData,
          boardId: boardData.id,
          statusId: boardData.statuses[0]?.id // Use first status as default
        })
      })

      if (response.ok) {
        setIsCreatingTask(false)
        onRefresh()
      }
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header with search and filters */}
      <div className="p-6 border-b border-gray-200 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 flex-1">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar tareas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              />
            </div>

            {/* Filter Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center px-3 py-2 border rounded-md text-sm transition-colors ${
                showFilters
                  ? 'bg-electric-blue text-white border-electric-blue'
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <AdjustmentsHorizontalIcon className="w-4 h-4 mr-2" />
              Filtros
            </button>
          </div>

          {/* New Task Button */}
          <button
            onClick={() => setIsCreatingTask(true)}
            className="flex items-center px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Nueva Tarea
          </button>
        </div>

        {/* Filters */}
        {showFilters && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-gray-50 rounded-lg">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Estado</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              >
                <option value="all">Todos los estados</option>
                {boardData.statuses.map(status => (
                  <option key={status.id} value={status.id}>{status.name}</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Prioridad</label>
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              >
                <option value="all">Todas las prioridades</option>
                <option value="HIGH">Alta</option>
                <option value="MEDIUM">Media</option>
                <option value="LOW">Baja</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Asignado a</label>
              <select
                value={selectedAssignee}
                onChange={(e) => setSelectedAssignee(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              >
                <option value="all">Todos</option>
                <option value="unassigned">Sin asignar</option>
                {boardData.assignments.map(assignment => (
                  <option key={assignment.user.id} value={assignment.user.id}>
                    {assignment.user.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">
              <button
                onClick={() => {
                  setSearchTerm('')
                  setSelectedStatus('all')
                  setSelectedPriority('all')
                  setSelectedAssignee('all')
                }}
                className="w-full px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Limpiar filtros
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Task List */}
      <div className="flex-1 overflow-auto">
        {/* Table Header */}
        <div className="sticky top-0 bg-gray-50 border-b border-gray-200 px-6 py-3">
          <div className="grid grid-cols-12 gap-4 text-xs font-medium text-gray-500 uppercase tracking-wider">
            <div className="col-span-4">
              <button
                onClick={() => handleSort('title')}
                className="flex items-center hover:text-gray-700 transition-colors"
              >
                Tarea
                <ChevronUpDownIcon className="w-3 h-3 ml-1" />
              </button>
            </div>
            <div className="col-span-2">
              <button
                onClick={() => handleSort('status')}
                className="flex items-center hover:text-gray-700 transition-colors"
              >
                Estado
                <ChevronUpDownIcon className="w-3 h-3 ml-1" />
              </button>
            </div>
            <div className="col-span-1">
              <button
                onClick={() => handleSort('priority')}
                className="flex items-center hover:text-gray-700 transition-colors"
              >
                Prioridad
                <ChevronUpDownIcon className="w-3 h-3 ml-1" />
              </button>
            </div>
            <div className="col-span-2">
              <button
                onClick={() => handleSort('assignee')}
                className="flex items-center hover:text-gray-700 transition-colors"
              >
                Asignado
                <ChevronUpDownIcon className="w-3 h-3 ml-1" />
              </button>
            </div>
            <div className="col-span-2">
              <button
                onClick={() => handleSort('dueDate')}
                className="flex items-center hover:text-gray-700 transition-colors"
              >
                Fecha límite
                <ChevronUpDownIcon className="w-3 h-3 ml-1" />
              </button>
            </div>
            <div className="col-span-1">
              Info
            </div>
          </div>
        </div>

        {/* Task Rows */}
        <div className="px-6">
          {/* Quick Task Creation Row */}
          {isCreatingTask && (
            <QuickTaskRow
              onSubmit={createTask}
              onCancel={() => setIsCreatingTask(false)}
              boardUsers={boardData.assignments}
            />
          )}

          {filteredAndSortedTasks.length === 0 && !isCreatingTask ? (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-2">
                <MagnifyingGlassIcon className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-sm font-medium text-gray-900 mb-1">No hay tareas</h3>
              <p className="text-sm text-gray-500">
                {searchTerm || selectedStatus !== 'all' || selectedPriority !== 'all' || selectedAssignee !== 'all'
                  ? 'No se encontraron tareas con los filtros aplicados.'
                  : 'No hay tareas en este board.'}
              </p>
            </div>
          ) : (
            <div className="space-y-0">
              {filteredAndSortedTasks.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  isSelected={selectedTask === task.id}
                  onClick={() => setSelectedTask(selectedTask === task.id ? null : task.id)}
                  onRefresh={onRefresh}
                  boardUsers={boardData.assignments}
                  openTaskMenu={openTaskMenu}
                  setOpenTaskMenu={setOpenTaskMenu}
                  getPriorityColor={getPriorityColor}
                  getPriorityLabel={getPriorityLabel}
                  formatDate={formatDate}
                  isOverdue={isOverdue}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Selected Task Details */}
      {selectedTask && (
        <TaskCard
          task={filteredAndSortedTasks.find(t => t.id === selectedTask)!}
          onUpdate={onRefresh}
          boardUsers={boardData.assignments}
        />
      )}
    </div>
  )
}

// Quick Task Creation Row Component
function QuickTaskRow({
  onSubmit,
  onCancel,
  boardUsers
}: {
  onSubmit: (data: any) => void
  onCancel: () => void
  boardUsers: Array<{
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
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [assigneeId, setAssigneeId] = useState('')
  const [dueDate, setDueDate] = useState('')
  const [estimatedHours, setEstimatedHours] = useState('')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title: title.trim(),
      priority,
      assigneeId: assigneeId || null,
      dueDate: dueDate || null,
      estimatedHours: estimatedHours ? Number(estimatedHours) : null
    })
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') {
      onCancel()
    } else if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit(e as any)
    }
  }

  return (
    <form onSubmit={handleSubmit} onKeyDown={handleKeyDown}>
      <div className="grid grid-cols-12 gap-4 py-4 border-b border-gray-200 bg-blue-50">
        {/* Task Title & Description */}
        <div className="col-span-4">
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Título de la tarea..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
            autoFocus
          />
        </div>

        {/* Status - Not editable for new tasks */}
        <div className="col-span-2 flex items-center">
          <span className="text-sm text-gray-500">Nuevo</span>
        </div>

        {/* Priority */}
        <div className="col-span-1">
          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
          >
            <option value="LOW">Baja</option>
            <option value="MEDIUM">Media</option>
            <option value="HIGH">Alta</option>
          </select>
        </div>

        {/* Assignee */}
        <div className="col-span-2">
          <select
            value={assigneeId}
            onChange={(e) => setAssigneeId(e.target.value)}
            className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
          >
            <option value="">Sin asignar</option>
            {boardUsers.map(assignment => (
              <option key={assignment.user.id} value={assignment.user.id}>
                {assignment.user.name}
              </option>
            ))}
          </select>
        </div>

        {/* Due Date */}
        <div className="col-span-2">
          <input
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
            className="w-full px-2 py-2 text-xs border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
          />
        </div>

        {/* Actions */}
        <div className="col-span-1 flex items-center space-x-1">
          <button
            type="submit"
            className="px-2 py-1 bg-electric-blue text-white text-xs rounded hover:bg-blue-600 transition-colors"
          >
            ✓
          </button>
          <button
            type="button"
            onClick={onCancel}
            className="px-2 py-1 text-gray-600 text-xs border border-gray-300 rounded hover:bg-gray-50 transition-colors"
          >
            ✕
          </button>
        </div>
      </div>
    </form>
  )
}

// Task Row Component with context menu and inline editing
function TaskRow({
  task,
  isSelected,
  onClick,
  onRefresh,
  boardUsers,
  openTaskMenu,
  setOpenTaskMenu,
  getPriorityColor,
  getPriorityLabel,
  formatDate,
  isOverdue
}: {
  task: any
  isSelected: boolean
  onClick: () => void
  onRefresh: () => void
  boardUsers: Array<{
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
  openTaskMenu: string | null
  setOpenTaskMenu: (id: string | null) => void
  getPriorityColor: (priority: string) => string
  getPriorityLabel: (priority: string) => string
  formatDate: (date?: string) => string | null
  isOverdue: (date?: string) => boolean
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState(task.title)

  const updateTask = async (updates: any) => {
    try {
      const response = await fetch(`/api/admin/tasks/${task.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(updates)
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const handleTitleSave = () => {
    if (editedTitle.trim() !== task.title) {
      updateTask({ title: editedTitle.trim() })
    }
    setIsEditingTitle(false)
  }

  const handleTitleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleTitleSave()
    } else if (e.key === 'Escape') {
      setEditedTitle(task.title)
      setIsEditingTitle(false)
    }
  }

  const assignTask = async (userId: string | null) => {
    try {
      const url = `/api/admin/tasks/${task.id}/assign`
      const response = await fetch(url, {
        method: userId ? 'POST' : 'DELETE',
        headers: {
          'Content-Type': 'application/json'
        },
        ...(userId && { body: JSON.stringify({ assigneeId: userId }) })
      })

      if (response.ok) {
        onRefresh()
        setOpenTaskMenu(null)
      }
    } catch (error) {
      console.error('Error assigning task:', error)
    }
  }

  const deleteTask = async () => {
    if (!confirm('¿Estás seguro de que quieres eliminar esta tarea?')) {
      return
    }

    try {
      const response = await fetch(`/api/admin/tasks/${task.id}`, {
        method: 'DELETE'
      })

      if (response.ok) {
        onRefresh()
        setOpenTaskMenu(null)
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  return (
    <div
      onClick={onClick}
      onContextMenu={(e) => {
        e.preventDefault()
        setOpenTaskMenu(openTaskMenu === task.id ? null : task.id)
      }}
      className="grid grid-cols-12 gap-4 py-4 border-b border-gray-100 hover:bg-gray-50 cursor-pointer transition-colors relative group"
    >
      {/* Task Title & Description */}
      <div className="col-span-4">
        {isEditingTitle ? (
          <input
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleTitleSave}
            onKeyDown={handleTitleKeyDown}
            className="w-full px-2 py-1 border border-electric-blue rounded-md focus:outline-none text-sm"
            autoFocus
          />
        ) : (
          <h4
            className="font-medium text-gray-900 mb-1 line-clamp-1 cursor-text"
            onDoubleClick={() => setIsEditingTitle(true)}
          >
            {task.title}
          </h4>
        )}
        {task.description && (
          <p className="text-sm text-gray-600 line-clamp-1">
            {task.description}
          </p>
        )}
        {task.tags.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-2">
            {task.tags.slice(0, 2).map((tag: string, index: number) => (
              <span
                key={index}
                className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-700"
              >
                {tag}
              </span>
            ))}
            {task.tags.length > 2 && (
              <span className="inline-flex items-center px-1.5 py-0.5 rounded text-xs bg-gray-100 text-gray-500">
                +{task.tags.length - 2}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Status */}
      <div className="col-span-2 flex items-start">
        <span
          className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium text-white"
          style={{ backgroundColor: task.status.color }}
        >
          {task.status.name}
        </span>
      </div>

      {/* Priority */}
      <div className="col-span-1 flex items-start">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(task.priority)}`}>
          {getPriorityLabel(task.priority)}
        </span>
      </div>

      {/* Assignee */}
      <div className="col-span-2 flex items-start">
        {task.assignee ? (
          <div className="flex items-center">
            {task.assignee.avatar ? (
              <img
                src={task.assignee.avatar}
                alt={task.assignee.name}
                className="w-6 h-6 rounded-full mr-2"
              />
            ) : (
              <div className="w-6 h-6 rounded-full bg-gray-200 flex items-center justify-center mr-2">
                <span className="text-xs font-medium text-gray-600">
                  {task.assignee.name.charAt(0).toUpperCase()}
                </span>
              </div>
            )}
            <span className="text-sm text-gray-900 truncate">
              {task.assignee.name}
            </span>
          </div>
        ) : (
          <div className="flex items-center text-sm text-gray-400">
            <UserIcon className="w-4 h-4 mr-1" />
            Sin asignar
          </div>
        )}
      </div>

      {/* Due Date */}
      <div className="col-span-2 flex items-start">
        {task.dueDate ? (
          <div className={`flex items-center text-sm ${isOverdue(task.dueDate) ? 'text-red-600' : 'text-gray-600'}`}>
            <CalendarIcon className="w-4 h-4 mr-1" />
            {formatDate(task.dueDate)}
          </div>
        ) : (
          <span className="text-sm text-gray-400">-</span>
        )}
      </div>

      {/* Info & Menu */}
      <div className="col-span-1 flex items-start justify-between">
        <div className="flex space-x-2">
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

        {/* Context Menu Button */}
        <div className="relative">
          <button
            onClick={(e) => {
              e.stopPropagation()
              setOpenTaskMenu(openTaskMenu === task.id ? null : task.id)
            }}
            className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-gray-600 rounded transition-all"
            data-menu-trigger
          >
            <EllipsisVerticalIcon className="w-4 h-4" />
          </button>

          {/* Context Menu */}
          {openTaskMenu === task.id && (
            <div className="absolute right-0 top-6 w-48 bg-white rounded-lg shadow-xl border border-gray-200 z-50 ring-1 ring-black ring-opacity-5" data-menu-content>
              <div className="py-1">
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    setIsEditingTitle(true)
                    setOpenTaskMenu(null)
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                >
                  <PencilIcon className="w-4 h-4 mr-2" />
                  Editar título
                </button>

                <div className="border-t border-gray-200 my-1"></div>

                <div className="px-4 py-2">
                  <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Asignar a</span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    assignTask(null)
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50"
                >
                  Sin asignar
                </button>
                {boardUsers.map(assignment => (
                  <button
                    key={assignment.user.id}
                    onClick={(e) => {
                      e.stopPropagation()
                      assignTask(assignment.user.id)
                    }}
                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center"
                  >
                    {assignment.user.avatar ? (
                      <img
                        src={assignment.user.avatar}
                        alt={assignment.user.name}
                        className="w-4 h-4 rounded-full mr-2"
                      />
                    ) : (
                      <div className="w-4 h-4 rounded-full bg-gray-200 flex items-center justify-center mr-2">
                        <span className="text-xs font-medium text-gray-600">
                          {assignment.user.name.charAt(0).toUpperCase()}
                        </span>
                      </div>
                    )}
                    {assignment.user.name}
                  </button>
                ))}

                <div className="border-t border-gray-200 my-1"></div>

                <button
                  onClick={(e) => {
                    e.stopPropagation()
                    deleteTask()
                  }}
                  className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center"
                >
                  <TrashIcon className="w-4 h-4 mr-2" />
                  Eliminar
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}