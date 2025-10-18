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

// GET /api/admin/boards - Get all boards
export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const boards = await prisma.board.findMany({
      where: {
        isActive: true
        // Temporarily removing boardState filter to test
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
      },
      orderBy: { updatedAt: 'desc' }
    })

    return NextResponse.json({ boards })
  } catch (error) {
    console.error('Get boards error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

// POST /api/admin/boards - Create new board
export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { title, description, color, icon, clientId, teamMembers = [] } = await request.json()

    if (!title) {
      return NextResponse.json(
        { error: 'Title is required' },
        { status: 400 }
      )
    }

    // Create board with default statuses
    const board = await prisma.board.create({
      data: {
        title,
        description,
        color: color || '#3B82F6',
        icon,
        createdBy: authCheck.userId,
        statuses: {
          create: [
            {
              name: 'Pendiente',
              color: '#6B7280',
              order: 0,
              isDefault: true
            },
            {
              name: 'En Proceso',
              color: '#F59E0B',
              order: 1
            },
            {
              name: 'Finalizado',
              color: '#10B981',
              order: 2
            }
          ]
        },
        assignments: {
          create: [
            {
              userId: authCheck.userId,
              role: 'OWNER'
            },
            // Add client as viewer if provided and not the same as creator
            ...(clientId && clientId !== authCheck.userId ? [{
              userId: clientId,
              role: 'VIEWER' as const
            }] : []),
            // Add team members (excluding creator and client to avoid duplicates)
            ...teamMembers
              .filter((userId: string) => userId !== authCheck.userId && userId !== clientId)
              .map((userId: string) => ({
                userId,
                role: 'MEMBER' as const
              }))
          ]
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

    return NextResponse.json({ board }, { status: 201 })
  } catch (error) {
    console.error('Create board error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}