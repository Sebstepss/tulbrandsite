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

// PUT /api/admin/boards/[id]/trash - Move board to trash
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

    // Check if user has permission to delete
    const assignment = board.assignments[0]
    if (!assignment || !['OWNER', 'ADMIN'].includes(assignment.role)) {
      return NextResponse.json(
        { error: 'Insufficient permissions to delete this board' },
        { status: 403 }
      )
    }

    // Move to trash instead of deleting
    const updatedBoard = await prisma.board.update({
      where: { id },
      data: {
        boardState: 'DELETED',
        deletedAt: new Date(),
        isActive: false
      }
    })

    return NextResponse.json({
      success: true,
      board: updatedBoard
    })
  } catch (error) {
    console.error('Move board to trash error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}