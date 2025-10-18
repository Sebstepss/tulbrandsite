'use client'

import { useState, useMemo } from 'react'
import {
  ChevronLeftIcon,
  ChevronRightIcon,
  PlusIcon,
  CalendarIcon,
  ClockIcon,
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

interface CalendarViewProps {
  boardData: BoardData
  onRefresh: () => void
}

type ViewMode = 'month' | 'week'

export default function CalendarView({ boardData, onRefresh }: CalendarViewProps) {
  const [currentDate, setCurrentDate] = useState(new Date())
  const [viewMode, setViewMode] = useState<ViewMode>('month')
  const [selectedTask, setSelectedTask] = useState<string | null>(null)
  const [isCreatingTask, setIsCreatingTask] = useState(false)
  const [selectedDate, setSelectedDate] = useState<Date | null>(null)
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

  // Get tasks with dates
  const tasksWithDates = useMemo(() => {
    return allTasks.filter(task => task.dueDate || task.startDate)
  }, [allTasks])

  // Function to get tasks for a specific date
  const getTasksForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return tasksWithDates.filter(task => {
      const taskDate = task.dueDate ? task.dueDate.split('T')[0] : null
      const startDate = task.startDate ? task.startDate.split('T')[0] : null
      return taskDate === dateString || startDate === dateString
    })
  }

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear()
    const month = currentDate.getMonth()

    const firstDayOfMonth = new Date(year, month, 1)
    const lastDayOfMonth = new Date(year, month + 1, 0)
    const firstDayOfWeek = firstDayOfMonth.getDay()
    const daysInMonth = lastDayOfMonth.getDate()

    const days = []

    // Add empty cells for days before the month starts
    for (let i = 0; i < firstDayOfWeek; i++) {
      const prevDate = new Date(year, month, -firstDayOfWeek + i + 1)
      days.push({
        date: prevDate,
        isCurrentMonth: false,
        tasks: getTasksForDate(prevDate)
      })
    }

    // Add days of the current month
    for (let i = 1; i <= daysInMonth; i++) {
      const date = new Date(year, month, i)
      days.push({
        date: date,
        isCurrentMonth: true,
        tasks: getTasksForDate(date)
      })
    }

    // Add empty cells for days after the month ends
    const remainingCells = 42 - days.length // 6 rows × 7 days
    for (let i = 1; i <= remainingCells; i++) {
      const nextDate = new Date(year, month + 1, i)
      days.push({
        date: nextDate,
        isCurrentMonth: false,
        tasks: getTasksForDate(nextDate)
      })
    }

    return days
  }, [currentDate, tasksWithDates])

  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate)
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1)
      } else {
        newDate.setMonth(newDate.getMonth() + 1)
      }
      return newDate
    })
  }

  const navigateWeek = (direction: 'prev' | 'next') => {
    setCurrentDate(prevDate => {
      const newDate = new Date(prevDate)
      if (direction === 'prev') {
        newDate.setDate(newDate.getDate() - 7)
      } else {
        newDate.setDate(newDate.getDate() + 7)
      }
      return newDate
    })
  }

  const goToToday = () => {
    setCurrentDate(new Date())
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long'
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  const isOverdue = (task: any) => {
    if (!task.dueDate) return false
    return new Date(task.dueDate) < new Date()
  }

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH':
        return 'border-l-red-500 bg-red-50'
      case 'MEDIUM':
        return 'border-l-yellow-500 bg-yellow-50'
      case 'LOW':
        return 'border-l-green-500 bg-green-50'
      default:
        return 'border-l-gray-500 bg-gray-50'
    }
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
          statusId: boardData.statuses[0]?.id, // Use first status as default
          dueDate: selectedDate?.toISOString().split('T')[0] || taskData.dueDate
        })
      })

      if (response.ok) {
        setIsCreatingTask(false)
        setSelectedDate(null)
        onRefresh()
      }
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {formatDate(currentDate)}
            </h2>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => viewMode === 'month' ? navigateMonth('prev') : navigateWeek('prev')}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronLeftIcon className="w-4 h-4" />
              </button>

              <button
                onClick={goToToday}
                className="px-3 py-2 text-sm text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors"
              >
                Hoy
              </button>

              <button
                onClick={() => viewMode === 'month' ? navigateMonth('next') : navigateWeek('next')}
                className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-md transition-colors"
              >
                <ChevronRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {/* View Mode Toggle */}
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('month')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'month'
                    ? 'bg-white text-electric-blue shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Mes
              </button>
              <button
                onClick={() => setViewMode('week')}
                className={`px-3 py-1 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'week'
                    ? 'bg-white text-electric-blue shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Semana
              </button>
            </div>

            <button
              onClick={() => {
                setSelectedDate(new Date())
                setIsCreatingTask(true)
              }}
              className="flex items-center px-4 py-2 bg-electric-blue text-white rounded-md hover:bg-blue-600 transition-colors"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Nueva Tarea
            </button>
          </div>
        </div>
      </div>

      {/* Calendar */}
      <div className="flex-1 overflow-hidden">
        {viewMode === 'month' ? (
          <MonthView
            calendarDays={calendarDays}
            onTaskClick={setSelectedTask}
            onDayClick={(date) => {
              setSelectedDate(date)
              setIsCreatingTask(true)
            }}
            isToday={isToday}
            isOverdue={isOverdue}
            getPriorityColor={getPriorityColor}
            openTaskMenu={openTaskMenu}
            setOpenTaskMenu={setOpenTaskMenu}
            boardUsers={boardData.assignments}
            onRefresh={onRefresh}
          />
        ) : (
          <WeekView
            currentDate={currentDate}
            tasksWithDates={tasksWithDates}
            onTaskClick={setSelectedTask}
            onDayClick={(date) => {
              setSelectedDate(date)
              setIsCreatingTask(true)
            }}
            isOverdue={isOverdue}
            getPriorityColor={getPriorityColor}
            openTaskMenu={openTaskMenu}
            setOpenTaskMenu={setOpenTaskMenu}
            boardUsers={boardData.assignments}
            onRefresh={onRefresh}
          />
        )}
      </div>

      {/* Selected Task Details */}
      {selectedTask && (
        <TaskCard
          task={allTasks.find(t => t.id === selectedTask)!}
          onUpdate={onRefresh}
          boardUsers={boardData.assignments}
        />
      )}

      {/* Task Creation Modal */}
      {isCreatingTask && selectedDate && (
        <CalendarTaskCreationModal
          selectedDate={selectedDate}
          onSubmit={createTask}
          onCancel={() => {
            setIsCreatingTask(false)
            setSelectedDate(null)
          }}
          boardUsers={boardData.assignments}
        />
      )}
    </div>
  )
}

// Month View Component
function MonthView({
  calendarDays,
  onTaskClick,
  onDayClick,
  isToday,
  isOverdue,
  getPriorityColor,
  openTaskMenu,
  setOpenTaskMenu,
  boardUsers,
  onRefresh
}: any) {
  const weekDays = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb']

  return (
    <div className="h-full flex flex-col">
      {/* Week day headers */}
      <div className="grid grid-cols-7 border-b border-gray-200">
        {weekDays.map(day => (
          <div key={day} className="p-4 text-center text-sm font-medium text-gray-500 bg-gray-50">
            {day}
          </div>
        ))}
      </div>

      {/* Calendar grid */}
      <div className="flex-1 grid grid-cols-7 border-l border-gray-200">
        {calendarDays.map((day: any, index: number) => (
          <div
            key={index}
            onClick={() => day.isCurrentMonth && onDayClick(day.date)}
            className={`border-r border-b border-gray-200 p-2 min-h-32 ${
              !day.isCurrentMonth ? 'bg-gray-50' : 'bg-white hover:bg-gray-50 cursor-pointer'
            }`}
          >
            {/* Date */}
            <div className={`text-sm font-medium mb-2 ${
              isToday(day.date)
                ? 'w-6 h-6 bg-electric-blue text-white rounded-full flex items-center justify-center'
                : day.isCurrentMonth
                ? 'text-gray-900'
                : 'text-gray-400'
            }`}>
              {day.date.getDate()}
            </div>

            {/* Tasks */}
            <div className="space-y-1">
              {day.tasks.slice(0, 3).map((task: any) => (
                <CalendarTaskItem
                  key={task.id}
                  task={task}
                  onTaskClick={onTaskClick}
                  isOverdue={isOverdue}
                  getPriorityColor={getPriorityColor}
                  openTaskMenu={openTaskMenu}
                  setOpenTaskMenu={setOpenTaskMenu}
                  boardUsers={boardUsers}
                  onRefresh={onRefresh}
                />
              ))}
              {day.tasks.length > 3 && (
                <div className="text-xs text-gray-500 px-2">
                  +{day.tasks.length - 3} más
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

// Week View Component
function WeekView({
  currentDate,
  tasksWithDates,
  onTaskClick,
  onDayClick,
  isOverdue,
  getPriorityColor,
  openTaskMenu,
  setOpenTaskMenu,
  boardUsers,
  onRefresh
}: any) {
  // Get the week's dates
  const startOfWeek = new Date(currentDate)
  startOfWeek.setDate(currentDate.getDate() - currentDate.getDay())

  const weekDates = Array.from({ length: 7 }, (_, i) => {
    const date = new Date(startOfWeek)
    date.setDate(startOfWeek.getDate() + i)
    return date
  })

  const weekDays = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

  const getTasksForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0]
    return tasksWithDates.filter((task: any) => {
      const taskDate = task.dueDate ? task.dueDate.split('T')[0] : null
      const startDate = task.startDate ? task.startDate.split('T')[0] : null
      return taskDate === dateString || startDate === dateString
    })
  }

  const isToday = (date: Date) => {
    const today = new Date()
    return date.toDateString() === today.toDateString()
  }

  return (
    <div className="h-full flex flex-col">
      {/* Week day headers */}
      <div className="grid grid-cols-8 border-b border-gray-200">
        <div className="p-4 border-r border-gray-200 bg-gray-50"></div>
        {weekDates.map((date, index) => (
          <div key={index} className="p-4 text-center border-r border-gray-200 bg-gray-50">
            <div className="text-sm font-medium text-gray-500">
              {weekDays[index]}
            </div>
            <div className={`text-lg font-semibold mt-1 ${
              isToday(date)
                ? 'w-8 h-8 bg-electric-blue text-white rounded-full flex items-center justify-center mx-auto'
                : 'text-gray-900'
            }`}>
              {date.getDate()}
            </div>
          </div>
        ))}
      </div>

      {/* Time slots */}
      <div className="flex-1 overflow-y-auto">
        <div className="grid grid-cols-8 min-h-full">
          {/* Time labels */}
          <div className="border-r border-gray-200 bg-gray-50">
            {Array.from({ length: 24 }, (_, hour) => (
              <div key={hour} className="h-16 p-2 border-b border-gray-200 text-xs text-gray-500">
                {hour.toString().padStart(2, '0')}:00
              </div>
            ))}
          </div>

          {/* Day columns */}
          {weekDates.map((date, dayIndex) => {
            const dayTasks = getTasksForDate(date)

            return (
              <div
                key={dayIndex}
                onClick={() => onDayClick(date)}
                className="border-r border-gray-200 relative hover:bg-gray-50 cursor-pointer"
              >
                {/* Time grid */}
                {Array.from({ length: 24 }, (_, hour) => (
                  <div key={hour} className="h-16 border-b border-gray-200"></div>
                ))}

                {/* Tasks overlay */}
                <div className="absolute inset-0 p-1 space-y-1">
                  {dayTasks.map((task: any, taskIndex: number) => (
                    <CalendarTaskItem
                      key={task.id}
                      task={task}
                      onTaskClick={onTaskClick}
                      isOverdue={isOverdue}
                      getPriorityColor={getPriorityColor}
                      openTaskMenu={openTaskMenu}
                      setOpenTaskMenu={setOpenTaskMenu}
                      boardUsers={boardUsers}
                      onRefresh={onRefresh}
                      style={{
                        position: 'absolute',
                        top: `${taskIndex * 60}px`,
                        zIndex: taskIndex + 1,
                        width: 'calc(100% - 8px)'
                      }}
                      showTime={true}
                    />
                  ))}
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
}

// Calendar Task Item Component with context menu
function CalendarTaskItem({
  task,
  onTaskClick,
  isOverdue,
  getPriorityColor,
  openTaskMenu,
  setOpenTaskMenu,
  boardUsers,
  onRefresh,
  style,
  showTime = false
}: any) {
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
      onClick={(e) => {
        e.stopPropagation()
        onTaskClick(task.id)
      }}
      onContextMenu={(e) => {
        e.preventDefault()
        e.stopPropagation()
        setOpenTaskMenu(openTaskMenu === task.id ? null : task.id)
      }}
      className={`px-2 py-1 text-xs rounded cursor-pointer border-l-2 hover:shadow-sm transition-shadow group relative ${
        getPriorityColor(task.priority)
      } ${
        isOverdue(task) ? 'opacity-75' : ''
      }`}
      style={style}
    >
      {/* Context Menu Button */}
      <div className="absolute top-1 right-1">
        <button
          onClick={(e) => {
            e.stopPropagation()
            setOpenTaskMenu(openTaskMenu === task.id ? null : task.id)
          }}
          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-gray-600 rounded transition-all"
          data-menu-trigger
        >
          <EllipsisVerticalIcon className="w-3 h-3" />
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
              {boardUsers.map((assignment: any) => (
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

      {/* Task Title */}
      {isEditingTitle ? (
        <input
          type="text"
          value={editedTitle}
          onChange={(e) => setEditedTitle(e.target.value)}
          onBlur={handleTitleSave}
          onKeyDown={handleTitleKeyDown}
          className="w-full px-1 py-0 border border-electric-blue rounded text-xs"
          autoFocus
          onClick={(e) => e.stopPropagation()}
        />
      ) : (
        <div
          className="font-medium text-gray-900 truncate cursor-text"
          onDoubleClick={(e) => {
            e.stopPropagation()
            setIsEditingTitle(true)
          }}
        >
          {task.title}
        </div>
      )}

      {/* Task Status and Time */}
      <div className="flex items-center text-gray-500 mt-1">
        <div
          className="w-2 h-2 rounded-full mr-1"
          style={{ backgroundColor: task.status.color }}
        ></div>
        <span className="truncate">{task.status.name}</span>
        {showTime && task.dueDate && (
          <>
            <ClockIcon className="w-3 h-3 ml-1 mr-1" />
            <span className="text-xs">
              {new Date(task.dueDate).toLocaleTimeString('es-ES', {
                hour: '2-digit',
                minute: '2-digit'
              })}
            </span>
          </>
        )}
      </div>
    </div>
  )
}

// Calendar Task Creation Modal
function CalendarTaskCreationModal({
  selectedDate,
  onSubmit,
  onCancel,
  boardUsers
}: {
  selectedDate: Date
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
  const [description, setDescription] = useState('')
  const [priority, setPriority] = useState('MEDIUM')
  const [assigneeId, setAssigneeId] = useState('')
  const [estimatedHours, setEstimatedHours] = useState('')
  const [dueTime, setDueTime] = useState('09:00')

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return

    const dueDateTime = new Date(selectedDate)
    const [hours, minutes] = dueTime.split(':')
    dueDateTime.setHours(parseInt(hours), parseInt(minutes))

    onSubmit({
      title: title.trim(),
      description: description.trim() || null,
      priority,
      assigneeId: assigneeId || null,
      estimatedHours: estimatedHours ? Number(estimatedHours) : null,
      dueDate: dueDateTime.toISOString()
    })
  }

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg max-w-md w-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">Nueva Tarea</h2>
            <p className="text-sm text-gray-600">{formatDate(selectedDate)}</p>
          </div>
          <button
            onClick={onCancel}
            className="text-gray-400 hover:text-gray-600"
          >
            ✕
          </button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              autoFocus
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Prioridad
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              >
                <option value="LOW">Baja</option>
                <option value="MEDIUM">Media</option>
                <option value="HIGH">Alta</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Hora
              </label>
              <input
                type="time"
                value={dueTime}
                onChange={(e) => setDueTime(e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Asignar a
            </label>
            <select
              value={assigneeId}
              onChange={(e) => setAssigneeId(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
            >
              <option value="">Sin asignar</option>
              {boardUsers.map(assignment => (
                <option key={assignment.user.id} value={assignment.user.id}>
                  {assignment.user.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Horas estimadas
            </label>
            <input
              type="number"
              value={estimatedHours}
              onChange={(e) => setEstimatedHours(e.target.value)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              placeholder="0"
              min="0"
              step="0.5"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-sm font-medium text-white bg-electric-blue border border-transparent rounded-md hover:bg-blue-600"
            >
              Crear Tarea
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}