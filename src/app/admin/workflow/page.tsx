'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuth } from '../../../contexts/AuthContext'
import {
  PlusIcon,
  Squares2X2Icon,
  EllipsisVerticalIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  BuildingOfficeIcon,
  TableCellsIcon,
  FunnelIcon,
  Bars3Icon,
  DocumentDuplicateIcon,
  CogIcon,
  ArchiveBoxIcon,
  EyeSlashIcon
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

interface CreateBoardModalProps {
  onClose: () => void
  onSuccess: () => void
}

export default function WorkflowPage() {
  const { user } = useAuth()
  const router = useRouter()
  const [boards, setBoards] = useState<Board[]>([])
  const [loading, setLoading] = useState(true)
  const [showCreateBoard, setShowCreateBoard] = useState(false)
  const [openMenu, setOpenMenu] = useState<string | null>(null)

  // New states for filters and views
  const [boardsViewType, setBoardsViewType] = useState<'cards' | 'table'>('cards')
  const [columnCount, setColumnCount] = useState(3)
  const [clientFilter, setClientFilter] = useState('')
  const [clients, setClients] = useState<Array<{id: string, name: string}>>([])
  const [showFilters, setShowFilters] = useState(false)
  const [draggedBoard, setDraggedBoard] = useState<string | null>(null)

  useEffect(() => {
    fetchBoards()
    fetchClients()
  }, [])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element
      if (target && !target.closest('[data-menu-trigger]') && !target.closest('[data-menu-content]')) {
        setOpenMenu(null)
      }
    }

    document.addEventListener('click', handleClickOutside)
    return () => document.removeEventListener('click', handleClickOutside)
  }, [])

  const fetchBoards = async () => {
    try {
      const response = await fetch('/api/admin/boards')
      const data = await response.json()

      if (response.ok) {
        setBoards(data.boards)
      } else {
        console.error('Error fetching boards:', data.error)
      }
    } catch (error) {
      console.error('Error fetching boards:', error)
    } finally {
      setLoading(false)
    }
  }

  const fetchClients = async () => {
    try {
      const response = await fetch('/api/admin/users?role=CLIENT')
      const data = await response.json()
      if (response.ok) {
        setClients(data.users.map((user: any) => ({ id: user.id, name: user.name })))
      }
    } catch (error) {
      console.error('Error fetching clients:', error)
    }
  }

  const deleteBoard = async (boardId: string) => {
    try {
      const response = await fetch(`/api/admin/boards/${boardId}/trash`, {
        method: 'PUT'
      })
      if (response.ok) {
        fetchBoards()
        setOpenMenu(null)
      }
    } catch (error) {
      console.error('Error deleting board:', error)
    }
  }

  const duplicateBoard = async (boardId: string) => {
    try {
      const response = await fetch(`/api/admin/boards/${boardId}/duplicate`, {
        method: 'POST'
      })
      if (response.ok) {
        fetchBoards()
        setOpenMenu(null)
      }
    } catch (error) {
      console.error('Error duplicating board:', error)
    }
  }

  const archiveBoard = async (boardId: string) => {
    try {
      const response = await fetch(`/api/admin/boards/${boardId}/archive`, {
        method: 'PUT'
      })
      if (response.ok) {
        fetchBoards()
        setOpenMenu(null)
      }
    } catch (error) {
      console.error('Error archiving board:', error)
    }
  }

  const configureBoard = (boardId: string) => {
    const board = boards.find(b => b.id === boardId)
    if (board) {
      const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
      router.push(`/admin/workflow/${boardSlug}/settings`)
      setOpenMenu(null)
    }
  }

  // Filter boards based on client
  const filteredBoards = boards.filter(board => {
    if (!clientFilter) return true
    return board.assignments.some(assignment =>
      assignment.user.id === clientFilter && assignment.user.role === 'CLIENT'
    )
  })

  // Grid column classes for responsive design
  const getGridCols = () => {
    switch (columnCount) {
      case 1: return 'grid-cols-1'
      case 2: return 'grid-cols-1 md:grid-cols-2'
      case 3: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
      case 4: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-4'
      default: return 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
    }
  }

  // Drag and drop functions
  const handleDragStart = (e: React.DragEvent, boardId: string) => {
    setDraggedBoard(boardId)
    e.dataTransfer.effectAllowed = 'move'
  }

  const handleDragEnd = () => {
    setDraggedBoard(null)
  }

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault()
    e.dataTransfer.dropEffect = 'move'
  }

  const handleDrop = (e: React.DragEvent, targetBoardId: string) => {
    e.preventDefault()

    if (!draggedBoard || draggedBoard === targetBoardId) return

    // Reorder boards array
    const draggedIndex = boards.findIndex(board => board.id === draggedBoard)
    const targetIndex = boards.findIndex(board => board.id === targetBoardId)

    if (draggedIndex === -1 || targetIndex === -1) return

    const newBoards = [...boards]
    const [removed] = newBoards.splice(draggedIndex, 1)
    newBoards.splice(targetIndex, 0, removed)

    setBoards(newBoards)
    setDraggedBoard(null)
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
      <div className="flex flex-col space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Workflow</h1>
            <p className="text-gray-600">Gestiona tus proyectos y tareas de manera eficiente</p>
          </div>
          <button
            onClick={() => setShowCreateBoard(true)}
            className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-electric-blue hover:bg-blue-600 transition-colors"
          >
            <PlusIcon className="w-4 h-4 mr-2" />
            Nuevo Board
          </button>
        </div>

        {/* Controls bar */}
        <div className="bg-white rounded-lg shadow-sm border p-4">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
            {/* View toggles */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setBoardsViewType('cards')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    boardsViewType === 'cards'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <Squares2X2Icon className="w-4 h-4 mr-2" />
                  Cards
                </button>
                <button
                  onClick={() => setBoardsViewType('table')}
                  className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    boardsViewType === 'table'
                      ? 'bg-white text-gray-900 shadow-sm'
                      : 'text-gray-500 hover:text-gray-700'
                  }`}
                >
                  <TableCellsIcon className="w-4 h-4 mr-2" />
                  Tabla
                </button>
              </div>

              {boardsViewType === 'cards' && (
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-500">Columnas:</span>
                  <select
                    value={columnCount}
                    onChange={(e) => setColumnCount(Number(e.target.value))}
                    className="text-sm border border-gray-300 rounded-md px-2 py-1"
                  >
                    <option value={1}>1</option>
                    <option value={2}>2</option>
                    <option value={3}>3</option>
                    <option value={4}>4</option>
                  </select>
                </div>
              )}
            </div>

            {/* Filter and action buttons */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  showFilters || clientFilter
                    ? 'bg-electric-blue text-white'
                    : 'text-gray-700 bg-gray-100 hover:bg-gray-200'
                }`}
              >
                <FunnelIcon className="w-4 h-4 mr-2" />
                Filtros
              </button>

              <button
                onClick={() => router.push('/admin/workflow/archive')}
                className="flex items-center px-3 py-2 text-sm text-gray-600 hover:text-gray-800 hover:bg-gray-50 rounded-md transition-colors"
              >
                <ArchiveBoxIcon className="w-4 h-4 mr-2" />
                Archivo
              </button>
              <button
                onClick={() => router.push('/admin/workflow/trash')}
                className="flex items-center px-3 py-2 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
              >
                <TrashIcon className="w-4 h-4 mr-2" />
                Papelera
              </button>
            </div>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 pt-4 border-t border-gray-200">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Cliente
                  </label>
                  <select
                    value={clientFilter}
                    onChange={(e) => setClientFilter(e.target.value)}
                    className="w-full text-sm border border-gray-300 rounded-md px-3 py-2"
                  >
                    <option value="">Todos los clientes</option>
                    {clients.map(client => (
                      <option key={client.id} value={client.id}>
                        {client.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {boards.length === 0 ? (
        // Empty state
        <div className="text-center py-12">
          <Squares2X2Icon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No hay boards</h3>
          <p className="mt-1 text-sm text-gray-500">
            Comienza creando tu primer board para organizar tus tareas.
          </p>
          <div className="mt-6">
            <button
              onClick={() => setShowCreateBoard(true)}
              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-electric-blue hover:bg-blue-600"
            >
              <PlusIcon className="w-4 h-4 mr-2" />
              Crear Board
            </button>
          </div>
        </div>
      ) : (
        // Boards display
        <div className="overflow-visible">
          {boardsViewType === 'cards' ? (
            // Cards view
            <div className={`grid ${getGridCols()} gap-6 overflow-visible`}>
              {filteredBoards.map((board) => (
                <div
                  key={board.id}
                  draggable
                  onDragStart={(e) => handleDragStart(e, board.id)}
                  onDragEnd={handleDragEnd}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, board.id)}
                  onContextMenu={(e) => {
                    e.preventDefault()
                    setOpenMenu(openMenu === board.id ? null : board.id)
                  }}
                  className={`bg-white rounded-lg shadow-sm border hover:shadow-md transition-all group relative cursor-move ${
                    draggedBoard === board.id ? 'opacity-50 scale-95' : ''
                  }`}
                  style={{ borderTopColor: board.color, borderTopWidth: '4px' }}
                >
                  {/* Board header */}
                  <div className="p-6 border-b border-gray-100">
                    <div className="flex items-center justify-between">
                      <div
                        className="flex items-center space-x-3 cursor-pointer flex-1"
                        onClick={() => {
                          const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                          router.push(`/admin/workflow/${boardSlug}`)
                        }}
                      >
                        <div
                          className="w-6 h-6 rounded-full shadow-md"
                          style={{ backgroundColor: board.color }}
                        ></div>
                        <h3 className="text-lg font-semibold text-gray-900 group-hover:text-electric-blue transition-colors">
                          {board.title}
                        </h3>
                      </div>
                      <div className="flex items-center space-x-1">
                        <div
                          className="p-1 rounded cursor-grab active:cursor-grabbing opacity-0 group-hover:opacity-100 transition-opacity"
                          onMouseDown={(e) => e.stopPropagation()}
                        >
                          <Bars3Icon className="w-4 h-4 text-gray-400" />
                        </div>
                        <div className="relative">
                          <button
                            onClick={(e) => {
                              e.stopPropagation()
                              setOpenMenu(openMenu === board.id ? null : board.id)
                            }}
                            className="p-1 rounded-full hover:bg-gray-100 transition-colors"
                            data-menu-trigger
                          >
                            <EllipsisVerticalIcon className="w-5 h-5 text-gray-400" />
                          </button>

                          {/* Contextual Menu */}
                          {openMenu === board.id && (
                            <div className="absolute right-0 top-8 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50 ring-1 ring-black ring-opacity-5" data-menu-content>
                              <div className="py-2">
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                                    router.push(`/admin/workflow/${boardSlug}`)
                                    setOpenMenu(null)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <Squares2X2Icon className="w-4 h-4 mr-2" />
                                  Ver Board
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                                    router.push(`/admin/workflow/${boardSlug}`)
                                    setOpenMenu(null)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <PencilIcon className="w-4 h-4 mr-2" />
                                  Editar
                                </button>
                                <div className="border-t border-gray-200 my-1"></div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    duplicateBoard(board.id)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
                                  Duplicar
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    configureBoard(board.id)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <CogIcon className="w-4 h-4 mr-2" />
                                  Configurar
                                </button>
                                <div className="border-t border-gray-200 my-1"></div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    // TODO: Show assign client modal
                                    setOpenMenu(null)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <BuildingOfficeIcon className="w-4 h-4 mr-2" />
                                  Asignar Cliente
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    // TODO: Show assign team modal
                                    setOpenMenu(null)
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                >
                                  <UserGroupIcon className="w-4 h-4 mr-2" />
                                  Asignar Equipo
                                </button>
                                <div className="border-t border-gray-200 my-1"></div>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (confirm('¿Estás seguro de que quieres archivar este board?')) {
                                      archiveBoard(board.id)
                                    } else {
                                      setOpenMenu(null)
                                    }
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50 flex items-center transition-colors"
                                >
                                  <ArchiveBoxIcon className="w-4 h-4 mr-2" />
                                  Archivar
                                </button>
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    if (confirm('¿Estás seguro de que quieres mover este board a la papelera?')) {
                                      deleteBoard(board.id)
                                    } else {
                                      setOpenMenu(null)
                                    }
                                  }}
                                  className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center transition-colors"
                                >
                                  <TrashIcon className="w-4 h-4 mr-2" />
                                  Mover a Papelera
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {board.description && (
                      <p className="mt-2 text-sm text-gray-600 line-clamp-2">{board.description}</p>
                    )}
                  </div>

                  {/* Board stats */}
                  <div className="p-6 space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-gray-900">{board._count.tasks}</div>
                        <div className="text-xs text-gray-500">Tareas</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-gray-900">{board.assignments.length}</div>
                        <div className="text-xs text-gray-500">Miembros</div>
                      </div>
                    </div>

                    {/* Team avatars */}
                    <div className="flex -space-x-2 justify-center">
                      {board.assignments.slice(0, 4).map((assignment, index) => (
                        <div
                          key={assignment.id}
                          className="w-8 h-8 rounded-full border-2 border-white bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-700 overflow-hidden"
                          style={{ zIndex: 4 - index }}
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
                      {board.assignments.length > 4 && (
                        <div className="w-8 h-8 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center text-xs font-medium text-gray-500">
                          +{board.assignments.length - 4}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            // Table view
            <div className="bg-white shadow-sm rounded-lg overflow-hidden">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Board
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Cliente
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Tareas
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Equipo
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actualizado
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Acciones
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBoards.map((board) => {
                    const clientAssignment = board.assignments.find(a => a.user.role === 'CLIENT')
                    return (
                      <tr
                        key={board.id}
                        draggable
                        onDragStart={(e) => handleDragStart(e, board.id)}
                        onDragEnd={handleDragEnd}
                        onDragOver={handleDragOver}
                        onDrop={(e) => handleDrop(e, board.id)}
                        onContextMenu={(e) => {
                          e.preventDefault()
                          setOpenMenu(openMenu === board.id ? null : board.id)
                        }}
                        className={`hover:bg-gray-50 cursor-move ${
                          draggedBoard === board.id ? 'opacity-50' : ''
                        }`}
                      >
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div
                            className="flex items-center cursor-pointer"
                            onClick={() => {
                              const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                              router.push(`/admin/workflow/${boardSlug}`)
                            }}
                          >
                            <div
                              className="w-4 h-4 rounded-full mr-3"
                              style={{ backgroundColor: board.color }}
                            ></div>
                            <div>
                              <div className="text-sm font-medium text-gray-900 hover:text-electric-blue transition-colors">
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
                          {clientAssignment ? clientAssignment.user.name : '-'}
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
                          {new Date(board.updatedAt).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="relative">
                            <button
                              onClick={(e) => {
                                e.stopPropagation()
                                setOpenMenu(openMenu === board.id ? null : board.id)
                              }}
                              className="text-gray-400 hover:text-gray-600"
                              data-menu-trigger
                            >
                              <EllipsisVerticalIcon className="w-5 h-5" />
                            </button>

                            {/* Contextual Menu for table */}
                            {openMenu === board.id && (
                              <div className="absolute right-0 top-8 w-56 bg-white rounded-lg shadow-xl border border-gray-200 z-50 ring-1 ring-black ring-opacity-5" data-menu-content>
                                <div className="py-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                                      router.push(`/admin/workflow/${boardSlug}`)
                                      setOpenMenu(null)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <Squares2X2Icon className="w-4 h-4 mr-2" />
                                    Ver Board
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      const boardSlug = board.title.toLowerCase().replace(/\s+/g, '-')
                                      router.push(`/admin/workflow/${boardSlug}`)
                                      setOpenMenu(null)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <PencilIcon className="w-4 h-4 mr-2" />
                                    Editar
                                  </button>
                                  <div className="border-t border-gray-200 my-1"></div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      duplicateBoard(board.id)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <DocumentDuplicateIcon className="w-4 h-4 mr-2" />
                                    Duplicar
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      configureBoard(board.id)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <CogIcon className="w-4 h-4 mr-2" />
                                    Configurar
                                  </button>
                                  <div className="border-t border-gray-200 my-1"></div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      // TODO: Show assign client modal
                                      setOpenMenu(null)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <BuildingOfficeIcon className="w-4 h-4 mr-2" />
                                    Asignar Cliente
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      // TODO: Show assign team modal
                                      setOpenMenu(null)
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-gray-700 hover:bg-gray-50 flex items-center transition-colors"
                                  >
                                    <UserGroupIcon className="w-4 h-4 mr-2" />
                                    Asignar Equipo
                                  </button>
                                  <div className="border-t border-gray-200 my-1"></div>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      if (confirm('¿Estás seguro de que quieres archivar este board?')) {
                                        archiveBoard(board.id)
                                      } else {
                                        setOpenMenu(null)
                                      }
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-orange-600 hover:bg-orange-50 flex items-center transition-colors"
                                  >
                                    <ArchiveBoxIcon className="w-4 h-4 mr-2" />
                                    Archivar
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation()
                                      if (confirm('¿Estás seguro de que quieres mover este board a la papelera?')) {
                                        deleteBoard(board.id)
                                      } else {
                                        setOpenMenu(null)
                                      }
                                    }}
                                    className="w-full text-left px-4 py-3 text-sm text-red-600 hover:bg-red-50 flex items-center transition-colors"
                                  >
                                    <TrashIcon className="w-4 h-4 mr-2" />
                                    Mover a Papelera
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Create Board Modal */}
          {showCreateBoard && (
            <CreateBoardModal
              onClose={() => setShowCreateBoard(false)}
              onSuccess={() => {
                setShowCreateBoard(false)
                fetchBoards()
              }}
            />
          )}
        </div>
      )}
    </div>
  )
}

// Create Board Modal Component
function CreateBoardModal({ onClose, onSuccess }: CreateBoardModalProps) {
  const [loading, setLoading] = useState(false)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    color: '#3B82F6',
    icon: '',
    clientId: '',
    teamMembers: [] as string[]
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const response = await fetch('/api/admin/boards', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      })

      if (response.ok) {
        onSuccess()
      } else {
        const error = await response.json()
        console.error('Error creating board:', error)
      }
    } catch (error) {
      console.error('Error creating board:', error)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Crear Nuevo Board</h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Título *
            </label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Descripción
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-electric-blue"
              rows={3}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Color
            </label>
            <input
              type="color"
              value={formData.color}
              onChange={(e) => setFormData({ ...formData, color: e.target.value })}
              className="w-full h-10 border border-gray-300 rounded-md"
            />
          </div>

          <div className="flex justify-end space-x-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-4 py-2 text-sm font-medium text-white bg-electric-blue border border-transparent rounded-md hover:bg-blue-600 disabled:opacity-50"
            >
              {loading ? 'Creando...' : 'Crear Board'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}