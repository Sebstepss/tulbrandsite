import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../lib/auth'
import { prisma } from '../../../../../lib/prisma'

async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    return { error: 'Not authenticated', status: 401 }
  }

  const payload = verifyToken(token)

  if (!payload) {
    return { error: 'Invalid token', status: 401 }
  }

  const user = await prisma.user.findUnique({
    where: { id: payload.userId }
  })

  if (!user || !['ADMIN', 'SUPER_ADMIN', 'EDITOR', 'WORKER'].includes(user.role)) {
    return { error: 'Insufficient permissions', status: 403 }
  }

  return { userId: payload.userId, user }
}

// POST /api/admin/tasks - Create new task
export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const {
      title,
      description,
      boardId,
      statusId,
      assignedTo,
      priority,
      dueDate,
      startDate,
      estimatedHours,
      tags,
      parentTaskId
    } = await request.json()

    if (!title || !boardId || !statusId) {
      return NextResponse.json(
        { error: 'Title, boardId, and statusId are required' },
        { status: 400 }
      )
    }

    // Verify board exists and user has access
    const board = await prisma.board.findUnique({
      where: { id: boardId },
      include: {
        assignments: {
          where: { userId: authCheck.userId }
        }
      }
    })

    if (!board || board.assignments.length === 0) {
      return NextResponse.json(
        { error: 'Board not found or access denied' },
        { status: 404 }
      )
    }

    // Get next position for task in the status
    const lastTask = await prisma.task.findFirst({
      where: { statusId },
      orderBy: { position: 'desc' }
    })

    const position = lastTask ? lastTask.position + 1 : 0

    const task = await prisma.task.create({
      data: {
        title,
        description,
        boardId,
        statusId,
        assignedTo,
        priority: priority || 'MEDIUM',
        dueDate: dueDate ? new Date(dueDate) : null,
        startDate: startDate ? new Date(startDate) : null,
        estimatedHours,
        tags: tags || [],
        parentTaskId,
        position,
        createdBy: authCheck.userId
      },
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        status: true,
        board: {
          select: {
            id: true,
            title: true
          }
        },
        _count: {
          select: {
            comments: true,
            subtasks: true
          }
        }
      }
    })

    return NextResponse.json({ task }, { status: 201 })
  } catch (error) {
    console.error('Create task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// GET /api/admin/tasks - Get tasks with filters
export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const boardId = searchParams.get('boardId')
    const statusId = searchParams.get('statusId')
    const assignedTo = searchParams.get('assignedTo')
    const priority = searchParams.get('priority')

    const where: any = {}

    if (boardId) where.boardId = boardId
    if (statusId) where.statusId = statusId
    if (assignedTo) where.assignedTo = assignedTo
    if (priority) where.priority = priority

    const tasks = await prisma.task.findMany({
      where,
      include: {
        assignee: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        status: true,
        board: {
          select: {
            id: true,
            title: true
          }
        },
        _count: {
          select: {
            comments: true,
            subtasks: true
          }
        }
      },
      orderBy: [
        { position: 'asc' },
        { createdAt: 'desc' }
      ]
    })

    return NextResponse.json({ tasks })
  } catch (error) {
    console.error('Get tasks error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}