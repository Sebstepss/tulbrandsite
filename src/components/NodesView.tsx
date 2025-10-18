'use client'

import { useState, useEffect, useRef, useMemo, useCallback } from 'react'
import {
  PlusIcon,
  MagnifyingGlassIcon,
  ArrowsPointingOutIcon,
  ArrowsPointingInIcon,
  Cog6ToothIcon,
  LinkIcon,
  UserPlusIcon,
  PlayIcon,
  CheckIcon,
  FlagIcon,
  LightBulbIcon,
  XMarkIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline'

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

interface NodesViewProps {
  boardData: BoardData
  onRefresh: () => void
}

interface Node {
  id: string
  type: 'status' | 'task' | 'goal' | 'milestone'
  x: number
  y: number
  width: number
  height: number
  data: any
  isSelected?: boolean
}

interface Connection {
  id: string
  from: string
  to: string
  type: 'dependency' | 'sequence' | 'goal'
  color?: string
}

interface NodePosition {
  x: number
  y: number
}

export default function NodesView({ boardData, onRefresh }: NodesViewProps) {
  const svgRef = useRef<SVGSVGElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const [nodes, setNodes] = useState<Node[]>([])
  const [connections, setConnections] = useState<Connection[]>([])
  const [selectedNodes, setSelectedNodes] = useState<string[]>([])
  const [draggedNode, setDraggedNode] = useState<string | null>(null)
  const [dragOffset, setDragOffset] = useState<NodePosition>({ x: 0, y: 0 })
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState<NodePosition>({ x: 0, y: 0 })
  const [searchTerm, setSearchTerm] = useState('')
  const [isLinkingMode, setIsLinkingMode] = useState(false)
  const [linkingFrom, setLinkingFrom] = useState<string | null>(null)
  const [showQuickActions, setShowQuickActions] = useState<string | null>(null)
  const [newTaskPosition, setNewTaskPosition] = useState<NodePosition | null>(null)

  // Initialize enhanced nodes with better positioning
  useEffect(() => {
    const statusNodes: Node[] = []
    const taskNodes: Node[] = []
    const goalNodes: Node[] = []

    // Create status nodes in a horizontal line
    boardData.statuses.forEach((status, index) => {
      statusNodes.push({
        id: `status-${status.id}`,
        type: 'status',
        x: 150 + (index * 400),
        y: 50,
        width: 320,
        height: 150,
        data: { ...status, tasksCount: status.tasks.length }
      })

      // Create task nodes for each status in vertical columns
      status.tasks.forEach((task, taskIndex) => {
        taskNodes.push({
          id: `task-${task.id}`,
          type: 'task',
          x: 150 + (index * 400),
          y: 250 + (taskIndex * 120),
          width: 320,
          height: 100,
          data: { ...task, status }
        })
      })
    })

    // Create goal nodes (milestones)
    const totalTasks = boardData.statuses.reduce((acc, status) => acc + status.tasks.length, 0)
    const completedTasks = boardData.statuses
      .filter(status => status.name.toLowerCase().includes('finalizado') || status.name.toLowerCase().includes('completado'))
      .reduce((acc, status) => acc + status.tasks.length, 0)

    goalNodes.push({
      id: 'main-goal',
      type: 'goal',
      x: 150 + (boardData.statuses.length * 400),
      y: 200,
      width: 280,
      height: 120,
      data: {
        title: `Objetivo: ${boardData.title}`,
        progress: totalTasks > 0 ? (completedTasks / totalTasks) * 100 : 0,
        totalTasks,
        completedTasks
      }
    })

    setNodes([...statusNodes, ...taskNodes, ...goalNodes])
    generateConnections([...statusNodes, ...taskNodes, ...goalNodes])
  }, [boardData])

  const generateConnections = (allNodes: Node[]) => {
    const newConnections: Connection[] = []

    // Connect tasks to their statuses
    allNodes.forEach(node => {
      if (node.type === 'task') {
        const statusNode = allNodes.find(n => n.type === 'status' && n.data.id === node.data.status.id)
        if (statusNode) {
          newConnections.push({
            id: `status-task-${node.id}`,
            from: statusNode.id,
            to: node.id,
            type: 'dependency',
            color: node.data.status.color
          })
        }
      }
    })

    // Connect tasks with same assignee (workflow sequences)
    const taskNodes = allNodes.filter(n => n.type === 'task')
    taskNodes.forEach(task1 => {
      if (task1.data.assignee) {
        taskNodes.forEach(task2 => {
          if (task1.id !== task2.id &&
              task2.data.assignee?.id === task1.data.assignee.id &&
              task1.data.status.order < task2.data.status.order) {
            newConnections.push({
              id: `sequence-${task1.id}-${task2.id}`,
              from: task1.id,
              to: task2.id,
              type: 'sequence',
              color: '#6366F1'
            })
          }
        })
      }
    })

    // Connect completed tasks to goal
    const goalNode = allNodes.find(n => n.type === 'goal')
    if (goalNode) {
      taskNodes.forEach(task => {
        if (task.data.status.name.toLowerCase().includes('finalizado') ||
            task.data.status.name.toLowerCase().includes('completado')) {
          newConnections.push({
            id: `goal-${task.id}`,
            from: task.id,
            to: goalNode.id,
            type: 'goal',
            color: '#10B981'
          })
        }
      })
    }

    setConnections(newConnections)
  }

  const handleMouseDown = useCallback((e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()

    if (isLinkingMode) {
      if (!linkingFrom) {
        setLinkingFrom(nodeId)
      } else if (linkingFrom !== nodeId) {
        // Create new connection
        const newConnection: Connection = {
          id: `custom-${linkingFrom}-${nodeId}`,
          from: linkingFrom,
          to: nodeId,
          type: 'dependency',
          color: '#8B5CF6'
        }
        setConnections(prev => [...prev, newConnection])
        setLinkingFrom(null)
        setIsLinkingMode(false)
      }
      return
    }

    setDraggedNode(nodeId)
    const node = nodes.find(n => n.id === nodeId)
    if (node) {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        setDragOffset({
          x: e.clientX - rect.left - node.x * zoom,
          y: e.clientY - rect.top - node.y * zoom
        })
      }
    }

    if (!selectedNodes.includes(nodeId)) {
      setSelectedNodes(e.ctrlKey ? [...selectedNodes, nodeId] : [nodeId])
    }
  }, [isLinkingMode, linkingFrom, nodes, selectedNodes, zoom])

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggedNode) {
      const rect = containerRef.current?.getBoundingClientRect()
      if (rect) {
        const newX = (e.clientX - rect.left - dragOffset.x) / zoom
        const newY = (e.clientY - rect.top - dragOffset.y) / zoom

        setNodes(prev =>
          prev.map(node =>
            node.id === draggedNode ? { ...node, x: newX, y: newY } : node
          )
        )
      }
    }
  }, [draggedNode, dragOffset, zoom])

  const handleMouseUp = useCallback(() => {
    setDraggedNode(null)
  }, [])

  const handleCanvasClick = useCallback((e: React.MouseEvent) => {
    if (e.target === e.currentTarget) {
      setSelectedNodes([])
      setShowQuickActions(null)

      if (isLinkingMode) {
        setIsLinkingMode(false)
        setLinkingFrom(null)
      }

      // Double click to create new task
      if (e.detail === 2) {
        const rect = containerRef.current?.getBoundingClientRect()
        if (rect) {
          const x = (e.clientX - rect.left) / zoom
          const y = (e.clientY - rect.top) / zoom
          setNewTaskPosition({ x, y })
        }
      }
    }
  }, [isLinkingMode, zoom])

  const createQuickTask = async (position: NodePosition, statusId?: string) => {
    try {
      const defaultStatus = statusId || boardData.statuses[0]?.id
      const response = await fetch('/api/admin/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: 'Nueva tarea',
          boardId: boardData.id,
          statusId: defaultStatus,
          priority: 'MEDIUM'
        })
      })

      if (response.ok) {
        onRefresh()
        setNewTaskPosition(null)
      }
    } catch (error) {
      console.error('Error creating task:', error)
    }
  }

  const changeTaskStatus = async (taskId: string, newStatusId: string) => {
    try {
      const response = await fetch('/api/admin/tasks/move', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          taskId,
          newStatusId,
          newPosition: 0
        })
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (error) {
      console.error('Error changing task status:', error)
    }
  }

  const assignTaskToUser = async (taskId: string, userId: string | null) => {
    try {
      const response = await fetch(`/api/admin/tasks/${taskId}/assign`, {
        method: userId ? 'POST' : 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        ...(userId && { body: JSON.stringify({ assigneeId: userId }) })
      })

      if (response.ok) {
        onRefresh()
      }
    } catch (error) {
      console.error('Error assigning task:', error)
    }
  }

  const deleteConnection = (connectionId: string) => {
    setConnections(prev => prev.filter(conn => conn.id !== connectionId))
  }

  const renderNode = (node: Node) => {
    const isSelected = selectedNodes.includes(node.id)
    const showActions = showQuickActions === node.id

    if (node.type === 'status') {
      return (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <rect
            width={node.width}
            height={node.height}
            rx="16"
            fill="white"
            stroke={node.data.color}
            strokeWidth={isSelected ? "4" : "2"}
            className="drop-shadow-lg cursor-pointer"
            onMouseDown={(e) => handleMouseDown(e, node.id)}
            onDoubleClick={() => setShowQuickActions(showActions ? null : node.id)}
          />

          <rect
            width={node.width}
            height="50"
            rx="16"
            fill={node.data.color}
          />

          <text
            x={node.width / 2}
            y="32"
            textAnchor="middle"
            className="fill-white font-bold text-lg"
          >
            {node.data.name}
          </text>

          <text
            x={node.width / 2}
            y="90"
            textAnchor="middle"
            className="fill-gray-700 font-medium"
          >
            {node.data.tasksCount} tareas
          </text>

          <rect
            x="20"
            y="110"
            width={node.width - 40}
            height="8"
            rx="4"
            fill="#E5E7EB"
          />
          <rect
            x="20"
            y="110"
            width={(node.width - 40) * 0.7}
            height="8"
            rx="4"
            fill={node.data.color}
          />

          {showActions && (
            <g transform={`translate(${node.width - 100}, 60)`}>
              <rect width="90" height="40" rx="8" fill="black" fillOpacity="0.8" />
              <text x="45" y="25" textAnchor="middle" className="fill-white text-sm cursor-pointer"
                    onClick={() => createQuickTask({ x: node.x, y: node.y + node.height + 20 }, node.data.id)}>
                + Tarea
              </text>
            </g>
          )}
        </g>
      )
    }

    if (node.type === 'task') {
      return (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <rect
            width={node.width}
            height={node.height}
            rx="12"
            fill="white"
            stroke={node.data.priority === 'HIGH' ? '#EF4444' : node.data.priority === 'MEDIUM' ? '#F59E0B' : '#10B981'}
            strokeWidth={isSelected ? "4" : "2"}
            strokeDasharray={node.data.priority === 'HIGH' ? '8,4' : 'none'}
            className="drop-shadow-md cursor-pointer"
            onMouseDown={(e) => handleMouseDown(e, node.id)}
            onDoubleClick={() => setShowQuickActions(showActions ? null : node.id)}
          />

          <rect
            width="8"
            height={node.height}
            rx="4"
            fill={node.data.priority === 'HIGH' ? '#EF4444' : node.data.priority === 'MEDIUM' ? '#F59E0B' : '#10B981'}
          />

          <text
            x="20"
            y="25"
            className="fill-gray-900 font-semibold text-sm"
          >
            {node.data.title.length > 30 ? `${node.data.title.substring(0, 30)}...` : node.data.title}
          </text>

          {node.data.assignee && (
            <g transform="translate(20, 40)">
              <circle cx="12" cy="12" r="12" fill="#E5E7EB" />
              <text x="12" y="17" textAnchor="middle" className="fill-gray-600 text-xs font-medium">
                {node.data.assignee.name.charAt(0).toUpperCase()}
              </text>
              <text x="35" y="17" className="fill-gray-600 text-xs">
                {node.data.assignee.name}
              </text>
            </g>
          )}

          {node.data.dueDate && (
            <text x="20" y="75" className="fill-gray-500 text-xs">
              {new Date(node.data.dueDate).toLocaleDateString('es-ES')}
            </text>
          )}

          {(node.data._count.comments > 0 || node.data._count.subtasks > 0) && (
            <g transform={`translate(${node.width - 80}, 75)`}>
              {node.data._count.comments > 0 && (
                <g>
                  <circle cx="15" cy="0" r="10" fill="#E5E7EB" />
                  <text x="15" y="4" textAnchor="middle" className="fill-gray-600 text-xs">
                    {node.data._count.comments}
                  </text>
                </g>
              )}
              {node.data._count.subtasks > 0 && (
                <g transform="translate(35, 0)">
                  <circle cx="15" cy="0" r="10" fill="#E5E7EB" />
                  <text x="15" y="4" textAnchor="middle" className="fill-gray-600 text-xs">
                    {node.data._count.subtasks}
                  </text>
                </g>
              )}
            </g>
          )}

          {showActions && (
            <g transform={`translate(${node.width - 200}, -50)`}>
              <rect width="190" height="40" rx="8" fill="black" fillOpacity="0.9" />
              <g className="cursor-pointer">
                <text x="20" y="25" className="fill-white text-xs"
                      onClick={() => setShowQuickActions(null)}>Estado</text>
                <text x="70" y="25" className="fill-white text-xs"
                      onClick={() => setShowQuickActions(null)}>Asignar</text>
                <text x="130" y="25" className="fill-white text-xs"
                      onClick={() => setIsLinkingMode(true)}>Vincular</text>
              </g>
            </g>
          )}
        </g>
      )
    }

    if (node.type === 'goal') {
      return (
        <g key={node.id} transform={`translate(${node.x}, ${node.y})`}>
          <rect
            width={node.width}
            height={node.height}
            rx="20"
            fill="white"
            stroke="#10B981"
            strokeWidth={isSelected ? "4" : "3"}
            className="drop-shadow-lg cursor-pointer"
            onMouseDown={(e) => handleMouseDown(e, node.id)}
          />

          <g transform="translate(20, 20)">
            <FlagIcon width="24" height="24" className="stroke-green-600" />
          </g>

          <text
            x="60"
            y="40"
            className="fill-gray-900 font-bold text-base"
          >
            {node.data.title}
          </text>

          <text
            x="20"
            y="70"
            className="fill-gray-600 text-sm"
          >
            Progreso: {Math.round(node.data.progress)}% ({node.data.completedTasks}/{node.data.totalTasks})
          </text>

          <rect
            x="20"
            y="85"
            width={node.width - 40}
            height="12"
            rx="6"
            fill="#E5E7EB"
          />
          <rect
            x="20"
            y="85"
            width={(node.width - 40) * (node.data.progress / 100)}
            height="12"
            rx="6"
            fill="#10B981"
          />
        </g>
      )
    }
  }

  const renderConnection = (connection: Connection) => {
    const fromNode = nodes.find(n => n.id === connection.from)
    const toNode = nodes.find(n => n.id === connection.to)

    if (!fromNode || !toNode) return null

    const fromX = fromNode.x + fromNode.width / 2
    const fromY = fromNode.y + fromNode.height
    const toX = toNode.x + toNode.width / 2
    const toY = toNode.y

    const midY = (fromY + toY) / 2
    const path = `M ${fromX} ${fromY} C ${fromX} ${midY} ${toX} ${midY} ${toX} ${toY}`

    const getConnectionStyle = () => {
      switch (connection.type) {
        case 'sequence':
          return { stroke: '#6366F1', strokeWidth: '3', strokeDasharray: '10,5' }
        case 'goal':
          return { stroke: '#10B981', strokeWidth: '4' }
        default:
          return { stroke: connection.color || '#9CA3AF', strokeWidth: '2' }
      }
    }

    const style = getConnectionStyle()

    return (
      <g key={connection.id}>
        <path
          d={path}
          fill="none"
          {...style}
          markerEnd="url(#arrowhead)"
          className="hover:opacity-75 cursor-pointer"
          onDoubleClick={() => deleteConnection(connection.id)}
        />
        {connection.type === 'sequence' && (
          <text
            x={(fromX + toX) / 2}
            y={(fromY + toY) / 2 - 10}
            textAnchor="middle"
            className="fill-indigo-600 text-xs font-medium"
          >
            Secuencia
          </text>
        )}
      </g>
    )
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-gray-50 to-blue-50">
      {/* Enhanced Header */}
      <div className="p-4 bg-white border-b border-gray-200 shadow-sm">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Buscar nodos..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 w-64 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-electric-blue focus:border-transparent"
              />
            </div>

            <div className="flex items-center space-x-2">
              <button
                onClick={() => setIsLinkingMode(!isLinkingMode)}
                className={`flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isLinkingMode
                    ? 'bg-indigo-100 text-indigo-700 border border-indigo-300'
                    : 'bg-white text-gray-700 border border-gray-300 hover:bg-gray-50'
                }`}
              >
                <LinkIcon className="w-4 h-4 mr-2" />
                {isLinkingMode ? 'Cancelar Vinculación' : 'Vincular Tareas'}
              </button>

              <div className="flex items-center space-x-1 bg-gray-100 rounded-lg p-1">
                <button
                  onClick={() => setZoom(Math.max(0.1, zoom - 0.1))}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
                >
                  <ArrowsPointingInIcon className="w-4 h-4" />
                </button>
                <span className="text-sm text-gray-600 min-w-16 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <button
                  onClick={() => setZoom(Math.min(3, zoom + 0.1))}
                  className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-md transition-colors"
                >
                  <ArrowsPointingOutIcon className="w-4 h-4" />
                </button>
              </div>

              <button
                onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }) }}
                className="px-3 py-2 text-sm text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Centrar
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <div className="text-sm text-gray-500">
              {selectedNodes.length > 0 && `${selectedNodes.length} seleccionados`}
            </div>

            <button className="flex items-center px-4 py-2 bg-electric-blue text-white rounded-lg hover:bg-blue-600 transition-colors">
              <PlusIcon className="w-4 h-4 mr-2" />
              Nuevo Nodo
            </button>
          </div>
        </div>

        {/* Mode indicator */}
        {isLinkingMode && (
          <div className="mt-3 p-3 bg-indigo-50 border border-indigo-200 rounded-lg">
            <div className="flex items-center text-indigo-800">
              <LightBulbIcon className="w-5 h-5 mr-2" />
              <span className="text-sm font-medium">
                Modo vinculación activo: Haz clic en dos nodos para conectarlos
                {linkingFrom && ' - Selecciona el nodo destino'}
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Canvas */}
      <div
        ref={containerRef}
        className="flex-1 overflow-hidden relative cursor-crosshair"
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onClick={handleCanvasClick}
      >
        <svg
          ref={svgRef}
          className="w-full h-full"
          style={{
            transform: `scale(${zoom}) translate(${pan.x}px, ${pan.y}px)`
          }}
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="12"
              markerHeight="8"
              refX="11"
              refY="4"
              orient="auto"
            >
              <polygon points="0 0, 12 4, 0 8" fill="#374151" />
            </marker>

            <pattern
              id="grid"
              width="40"
              height="40"
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 40 0 L 0 0 0 40"
                fill="none"
                stroke="#E5E7EB"
                strokeWidth="1"
                opacity="0.5"
              />
            </pattern>

            <filter id="shadow" x="-50%" y="-50%" width="200%" height="200%">
              <feDropShadow dx="2" dy="2" stdDeviation="3" floodOpacity="0.3"/>
            </filter>
          </defs>

          <rect width="100%" height="100%" fill="url(#grid)" />

          {connections.map(renderConnection)}
          {nodes.map(renderNode)}

          {/* Quick task creation preview */}
          {newTaskPosition && (
            <g transform={`translate(${newTaskPosition.x - 160}, ${newTaskPosition.y - 50})`}>
              <rect
                width="320"
                height="100"
                rx="12"
                fill="white"
                stroke="#3B82F6"
                strokeWidth="2"
                strokeDasharray="5,5"
                filter="url(#shadow)"
              />
              <text x="160" y="40" textAnchor="middle" className="fill-gray-700 font-medium">
                Nueva Tarea
              </text>
              <text x="160" y="60" textAnchor="middle" className="fill-gray-500 text-sm">
                Haz clic para crear
              </text>
              <g
                transform="translate(280, 20)"
                className="cursor-pointer"
                onClick={() => createQuickTask(newTaskPosition)}
              >
                <circle r="15" fill="#10B981" />
                <CheckIcon width="20" height="20" x="-10" y="-10" className="stroke-white" />
              </g>
              <g
                transform="translate(280, 60)"
                className="cursor-pointer"
                onClick={() => setNewTaskPosition(null)}
              >
                <circle r="15" fill="#EF4444" />
                <XMarkIcon width="20" height="20" x="-10" y="-10" className="stroke-white" />
              </g>
            </g>
          )}
        </svg>

        {/* Enhanced Legend */}
        <div className="absolute bottom-4 left-4 bg-white rounded-xl shadow-lg p-6 border border-gray-200 max-w-xs">
          <h4 className="text-sm font-semibold text-gray-900 mb-4">Leyenda del Flujo de Trabajo</h4>
          <div className="space-y-3 text-xs">
            <div className="flex items-center space-x-3">
              <div className="w-6 h-4 bg-red-500 rounded-sm"></div>
              <span className="text-gray-700">Alta prioridad</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-4 bg-yellow-500 rounded-sm"></div>
              <span className="text-gray-700">Media prioridad</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-4 bg-green-500 rounded-sm"></div>
              <span className="text-gray-700">Baja prioridad</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-2 border-2 border-dashed border-red-500 rounded-sm"></div>
              <span className="text-gray-700">Urgente</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-2 bg-indigo-500 rounded-sm" style={{ background: 'repeating-linear-gradient(90deg, #6366F1 0, #6366F1 10px, transparent 10px, transparent 15px)' }}></div>
              <span className="text-gray-700">Secuencia de trabajo</span>
            </div>
            <div className="flex items-center space-x-3">
              <div className="w-6 h-2 bg-green-500 rounded-sm"></div>
              <span className="text-gray-700">Conexión a objetivo</span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              • Doble clic: Acciones rápidas<br/>
              • Ctrl + clic: Selección múltiple<br/>
              • Doble clic en canvas: Nueva tarea
            </p>
          </div>
        </div>

        {/* Performance stats */}
        <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-4 border border-gray-200">
          <div className="text-sm font-medium text-gray-900 mb-2">Estadísticas del Proyecto</div>
          <div className="space-y-1 text-xs text-gray-600">
            <div>Nodos: {nodes.length}</div>
            <div>Conexiones: {connections.length}</div>
            <div>Tareas totales: {boardData.statuses.reduce((acc, s) => acc + s.tasks.length, 0)}</div>
            <div>Miembros: {boardData.assignments.length}</div>
          </div>
        </div>
      </div>
    </div>
  )
}