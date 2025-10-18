'use client'

import { useState, useEffect } from 'react'
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd'
import { PlusIcon, EllipsisHorizontalIcon, EllipsisVerticalIcon, PencilIcon, TrashIcon, UserIcon } from '@heroicons/react/24/outline'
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

interface KanbanViewProps {
  boardData: BoardData
  onRefresh: () => void
}

export default function KanbanView({ boardData, onRefresh }: KanbanViewProps) {
  const [board, setBoard] = useState(boardData)
  const [isCreatingTask, setIsCreatingTask] = useState<string | null>(null)
  const [openTaskMenu, setOpenTaskMenu] = useState<string | null>(null)

  useEffect(() => {
    setBoard(boardData)
  }, [boardData])

  const handleDragEnd = async (result: DropResult) => {
    const { destination, source, draggableId } = result

    if (!destination) {
      return
    }

    if (
      destination.droppableId === source.droppableId &&
      destination.index === source.index
    ) {
      return
    }

    const sourceStatusId = source.droppableId
    const destStatusId = destination.droppableId
    const taskId = draggableId

    // Optimistic update
    const newBoard = { ...board }
    const sourceStatus = newBoard.statuses.find(s => s.id === sourceStatusId)
    const destStatus = newBoard.statuses.find(s => s.id === destStatusId)

    if (!sourceStatus || !destStatus) return

    const task = sourceStatus.tasks.find(t => t.id === taskId)
    if (!task) return

    // Remove from source
    sourceStatus.tasks = sourceStatus.tasks.filter(t => t.id !== taskId)

    // Add to destination at the correct position
    task.position = destination.index
    destStatus.tasks.splice(destination.index, 0, task)

    // Recalculate positions
    sourceStatus.tasks.forEach((t, index) => {
      t.position = index
    })
    destStatus.tasks.forEach((t, index) => {
      t.position = index
    })

    setBoard(newBoard)

    try {
      const response = await fetch('/api/admin/tasks/move', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          taskId,
          newStatusId: destStatusId,
          newPosition: destination.index
        })
      })

      if (!response.ok) {
        // Revert on error
        setBoard(boardData)
        console.error('Failed to move task')
      }
    } catch (error) {
      // Revert on error
      setBoard(boardData)
      console.error('Error moving task:', error)
    }
  }

  const createTask = async (statusId: string, taskData: any) => {
    try {
      const response = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          ...taskData,
          boardId: board.id,
          statusId
        })
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'text-red-600'
      case 'MEDIUM':
        return 'text-yellow-600'
      case 'LOW':
        return 'text-green-600'
      default:
        return 'text-gray-600'
    }
  }

  return (
    <div className="h-full overflow-hidden">
      <DragDropContext onDragEnd={handleDragEnd}>
        <div className="flex h-full space-x-6 p-6 overflow-x-auto">
          {board.statuses
            .sort((a, b) => a.order - b.order)
            .map((status) => (
              <div
                key={status.id}
                className="flex-shrink-0 w-80 bg-gray-50 rounded-lg"
              >
                {/* Status Header */}
                <div className="p-4 border-b border-gray-200">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: status.color }}
                      ></div>
                      <h3 className="font-medium text-gray-900">
                        {status.name}
                      </h3>
                      <span className="text-sm text-gray-500 bg-gray-200 px-2 py-1 rounded">
                        {status.tasks.length}
                      </span>
                    </div>
                    <button className="p-1 text-gray-400 hover:text-gray-600 rounded">
                      <EllipsisHorizontalIcon className="w-5 h-5" />
                    </button>
                  </div>
                </div>

                {/* Tasks List */}
                <Droppable droppableId={status.id}>
                  {(provided, snapshot) => (
                    <div
                      ref={provided.innerRef}
                      {...provided.droppableProps}
                      className={`p-4 space-y-3 min-h-96 ${
                        snapshot.isDraggingOver ? 'bg-blue-50' : ''
                      }`}
                    >
                      {status.tasks
                        .sort((a, b) => a.position - b.position)
                        .map((task, index) => (
                          <Draggable
                            key={task.id}
                            draggableId={task.id}
                            index={index}
                          >
                            {(provided, snapshot) => (
                              <div
                                ref={provided.innerRef}
                                {...provided.draggableProps}
                                {...provided.dragHandleProps}
                                className={`${
                                  snapshot.isDragging
                                    ? 'rotate-2 shadow-lg'
                                    : ''
                                }`}
                              >
                                <KanbanTaskCard
                                  task={task}
                                  onUpdate={onRefresh}
                                  boardUsers={boardData.assignments}
                                  openTaskMenu={openTaskMenu}
                                  setOpenTaskMenu={setOpenTaskMenu}
                                />
                              </div>
                            )}
                          </Draggable>
                        ))}
                      {provided.placeholder}

                      {/* Add Task Button */}
                      {isCreatingTask === status.id ? (
                        <QuickTaskForm
                          onSubmit={(data) => {
                            createTask(status.id, data)
                            setIsCreatingTask(null)
                          }}
                          onCancel={() => setIsCreatingTask(null)}
                        />
                      ) : (
                        <button
                          onClick={() => setIsCreatingTask(status.id)}
                          className="w-full flex items-center justify-center px-4 py-3 text-sm text-gray-500 border-2 border-dashed border-gray-300 rounded-lg hover:border-gray-400 hover:text-gray-600 transition-colors"
                        >
                          <PlusIcon className="w-4 h-4 mr-2" />
                          Agregar tarea
                        </button>
                      )}
                    </div>
                  )}
                </Droppable>
              </div>
            ))}
        </div>
      </DragDropContext>
    </div>
  )
}

// Quick Task Creation Form
function QuickTaskForm({
  onSubmit,
  onCancel
}: {
  onSubmit: (data: any) => void
  onCancel: () => void
}) {
  const [title, setTitle] = useState('')
  const [priority, setPriority] = useState('MEDIUM')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    onSubmit({
      title: title.trim(),
      priority
    })
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white rounded-lg border p-3 space-y-3">
      <input
        type="text"
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Título de la tarea..."
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
        autoFocus
      />

      <select
        value={priority}
        onChange={(e) => setPriority(e.target.value)}
        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
      >
        <option value="LOW">Baja prioridad</option>
        <option value="MEDIUM">Media prioridad</option>
        <option value="HIGH">Alta prioridad</option>
      </select>

      <div className="flex space-x-2">
        <button
          type="submit"
          className="flex-1 px-3 py-2 bg-electric-blue text-white text-sm rounded-md hover:bg-blue-600 transition-colors"
        >
          Crear
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-3 py-2 text-gray-600 text-sm border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
        >
          Cancelar
        </button>
      </div>
    </form>
  )
}

// Enhanced Task Card for Kanban with context menu
function KanbanTaskCard({
  task,
  onUpdate,
  boardUsers,
  openTaskMenu,
  setOpenTaskMenu
}: {
  task: any
  onUpdate: () => void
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
}) {
  const [isEditingTitle, setIsEditingTitle] = useState(false)
  const [editedTitle, setEditedTitle] = useState(task.title)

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
        onUpdate()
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
        onUpdate()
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
        onUpdate()
        setOpenTaskMenu(null)
      }
    } catch (error) {
      console.error('Error deleting task:', error)
    }
  }

  return (
    <div
      onContextMenu={(e) => {
        e.preventDefault()
        setOpenTaskMenu(openTaskMenu === task.id ? null : task.id)
      }}
      className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all group relative"
    >
      {/* Priority Badge and Menu */}
      <div className="flex items-center justify-between mb-3">
        <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(task.priority)}`}>
          {getPriorityLabel(task.priority)}
        </span>
        <div className="flex items-center space-x-1">
          {task.dueDate && (
            <div className={`flex items-center text-xs ${isOverdue(task.dueDate) ? 'text-red-600' : 'text-gray-500'}`}>
              {formatDate(task.dueDate)}
            </div>
          )}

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

      {/* Task Title */}
      {isEditingTitle ? (
        <input
          type="text"
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={handleTitleSave}
          onKeyDown={handleTitleKeyDown}
          className="w-full px-2 py-1 border border-electric-blue rounded-md focus:outline-none text-sm font-medium mb-2"
          autoFocus
        />
      ) : (
        <h4
          className="font-medium text-gray-900 mb-2 line-clamp-2 cursor-text"
          onDoubleClick={() => setIsEditingTitle(true)}
        >
          {task.title}
        </h4>
      )}

      {/* Task Description */}
      {task.description && (
        <p className="text-sm text-gray-600 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      {/* Tags */}
      {task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-3">
          {task.tags.slice(0, 3).map((tag: string, index: number) => (
            <span
              key={index}
              className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-gray-100 text-gray-700"
            >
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

      {/* Footer */}
      <div className="flex items-center justify-between">
        {/* Assignee */}
        <div className="flex items-center">
          {task.assignee ? (
            <div className="flex items-center">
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
            <div className="flex items-center text-xs text-gray-400">
              <UserIcon className="w-4 h-4 mr-1" />
              Sin asignar
            </div>
          )}
        </div>

        {/* Counters */}
        <div className="flex items-center space-x-2">
          {task._count.comments > 0 && (
            <div className="flex items-center text-xs text-gray-500">
              {task._count.comments}
            </div>
          )}
          {task._count.subtasks > 0 && (
            <div className="flex items-center text-xs text-gray-500">
              {task._count.subtasks}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}