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

// PUT /api/admin/boards/[id]/restore - Restore board from archive or trash
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { id } = await params

    const board = await prisma.board.findUnique({
      where: { id },
      include: {
        assignments: {
          where: { userId: authCheck.userId }
        }
      }
    })

    if (!board) {
      return NextResponse.json(
        { error: 'Board not found' },
        { status: 404 }
      )
    }

    // Check if board is archived or deleted
    if (board.boardState === 'ACTIVE') {
      return NextResponse.json(
        { error: 'Board is already active' },
        { status: 400 }
      )
    }

    // Check if user has permission to restore
    const assignment = board.assignments[0]
    if (!assignment || !['OWNER', 'ADMIN'].includes(assignment.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions to restore this board' },
        { status: 403 }
      )
    }

    // Restore the board
    const updatedBoard = await prisma.board.update({
      where: { id },
      data: {
        boardState: 'ACTIVE',
        archivedAt: null,
        deletedAt: null,
        isActive: true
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
      board: updatedBoard
    })
  } catch (error) {
    console.error('Restore board error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}