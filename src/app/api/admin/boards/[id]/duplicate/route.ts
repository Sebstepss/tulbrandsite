import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../../../lib/auth'
import { prisma } from '../../../../../../../lib/prisma'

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

// POST /api/admin/boards/[id]/duplicate - Duplicate board
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { id } = await params

    const originalBoard = await prisma.board.findUnique({
      where: { id },
      include: {
        statuses: {
          include: {
            tasks: {
              include: {
                subtasks: true,
                comments: true
              }
            }
          },
          orderBy: { order: 'asc' }
        },
        assignments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true
              }
            }
          }
        }
      }
    })

    if (!originalBoard) {
      return NextResponse.json(
        { error: 'Board not found' },
        { status: 404 }
      )
    }

    // Check if user has permission to view/duplicate
    const assignment = originalBoard.assignments.find(a => a.userId === authCheck.userId)
    if (!assignment) {
      return NextResponse.json(
        { error: 'Insufficient permissions to duplicate this board' },
        { status: 403 }
      )
    }

    // Create duplicated board
    const duplicatedBoard = await prisma.board.create({
      data: {
        title: `${originalBoard.title} (Copia)`,
        description: originalBoard.description,
        color: originalBoard.color,
        icon: originalBoard.icon,
        createdBy: authCheck.userId,
        statuses: {
          create: originalBoard.statuses.map(status => ({
            name: status.name,
            color: status.color,
            order: status.order,
            isDefault: status.isDefault,
            tasks: {
              create: status.tasks.map(task => ({
                title: task.title,
                description: task.description,
                priority: task.priority,
                dueDate: task.dueDate,
                startDate: task.startDate,
                estimatedHours: task.estimatedHours,
                tags: task.tags,
                position: task.position,
                createdBy: authCheck.userId,
                boardId: '', // Will be auto-set by Prisma
                subtasks: {
                  create: task.subtasks.map(subtask => ({
                    title: subtask.title,
                    description: subtask.description,
                    priority: subtask.priority,
                    dueDate: subtask.dueDate,
                    startDate: subtask.startDate,
                    estimatedHours: subtask.estimatedHours,
                    tags: subtask.tags,
                    position: subtask.position,
                    createdBy: authCheck.userId,
                    boardId: '', // Will be auto-set by Prisma
                    statusId: '' // Will be set after creation
                  }))
                }
              }))
            }
          }))
        },
        assignments: {
          create: {
            userId: authCheck.userId,
            role: 'OWNER'
          }
        }
      },
      include: {
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
            avatar: true
          }
        },
        statuses: {
          orderBy: { order: 'asc' }
        },
        assignments: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                role: true
              }
            }
          }
        },
        _count: {
          select: {
            tasks: true
          }
        }
      }
    })

    return NextResponse.json({
      success: true,
      board: duplicatedBoard
    }, { status: 201 })
  } catch (error) {
    console.error('Duplicate board error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}