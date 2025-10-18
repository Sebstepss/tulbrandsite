import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../../lib/auth'
import { prisma } from '../../../../../../lib/prisma'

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

// POST /api/admin/tasks/move - Move task to different status/position
export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { taskId, newStatusId, newPosition } = await request.json()

    if (!taskId || !newStatusId || newPosition === undefined) {
      return NextResponse.json(
        { error: 'taskId, newStatusId, and newPosition are required' },
        { status: 400 }
      )
    }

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

    const oldStatusId = task.statusId
    const oldPosition = task.position

    await prisma.$transaction(async (tx) => {
      // If moving to a different status
      if (oldStatusId !== newStatusId) {
        // Update positions in old status (shift down items after old position)
        await tx.task.updateMany({
          where: {
            statusId: oldStatusId,
            position: { gt: oldPosition }
          },
          data: {
            position: { decrement: 1 }
          }
        })

        // Update positions in new status (shift up items at and after new position)
        await tx.task.updateMany({
          where: {
            statusId: newStatusId,
            position: { gte: newPosition }
          },
          data: {
            position: { increment: 1 }
          }
        })
      } else {
        // Moving within same status
        if (newPosition > oldPosition) {
          // Moving down: shift items between old and new position up
          await tx.task.updateMany({
            where: {
              statusId: oldStatusId,
              position: { gt: oldPosition, lte: newPosition }
            },
            data: {
              position: { decrement: 1 }
            }
          })
        } else if (newPosition < oldPosition) {
          // Moving up: shift items between new and old position down
          await tx.task.updateMany({
            where: {
              statusId: oldStatusId,
              position: { gte: newPosition, lt: oldPosition }
            },
            data: {
              position: { increment: 1 }
            }
          })
        }
      }

      // Update the task itself
      await tx.task.update({
        where: { id: taskId },
        data: {
          statusId: newStatusId,
          position: newPosition
        }
      })
    })

    // Return updated task
    const updatedTask = await prisma.task.findUnique({
      where: { id: taskId },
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
    console.error('Move task error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}