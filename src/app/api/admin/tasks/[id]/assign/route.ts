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

// POST /api/admin/tasks/[id]/assign - Assign task to user
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { assigneeId } = await request.json()
    const taskId = params.id

    // Get the task and verify access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        board: {
          include: {
            assignments: {
              where: { userId: authCheck.userId }
            }
          }
        }
      }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    if (task.board.assignments.length === 0) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // If assigneeId is provided, verify the user can be assigned
    if (assigneeId) {
      const assigneeInBoard = await prisma.boardAssignment.findFirst({
        where: {
          boardId: task.boardId,
          userId: assigneeId
        },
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
      })

      if (!assigneeInBoard) {
        return NextResponse.json(
          { error: 'User is not assigned to this board' },
          { status: 400 }
        )
      }
    }

    // Update task assignment
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        assigneeId: assigneeId || null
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

    return NextResponse.json({ task: updatedTask })
  } catch (error) {
    console.error('Assign task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// DELETE /api/admin/tasks/[id]/assign - Unassign task
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const taskId = params.id

    // Get the task and verify access
    const task = await prisma.task.findUnique({
      where: { id: taskId },
      include: {
        board: {
          include: {
            assignments: {
              where: { userId: authCheck.userId }
            }
          }
        }
      }
    })

    if (!task) {
      return NextResponse.json(
        { error: 'Task not found' },
        { status: 404 }
      )
    }

    if (task.board.assignments.length === 0) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Unassign task
    const updatedTask = await prisma.task.update({
      where: { id: taskId },
      data: {
        assigneeId: null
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

    return NextResponse.json({ task: updatedTask })
  } catch (error) {
    console.error('Unassign task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}