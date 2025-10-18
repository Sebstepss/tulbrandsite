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

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {

    const { slug } = await params
    const decodedSlug = decodeURIComponent(slug)

    // Convert slug back to potential board title
    const potentialTitle = decodedSlug.replace(/-/g, ' ')

    // Find board by title (case insensitive)
    const board = await prisma.board.findFirst({
      where: {
        title: {
          contains: potentialTitle,
          mode: 'insensitive'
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
        statuses: {
          include: {
            tasks: {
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
                _count: {
                  select: {
                    comments: true,
                    subtasks: true
                  }
                }
              },
              orderBy: {
                position: 'asc'
              }
            }
          },
          orderBy: {
            order: 'asc'
          }
        },
        _count: {
          select: {
            tasks: true
          }
        }
      }
    })

    if (!board) {
      return NextResponse.json(
        { error: 'Board no encontrado' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      board
    })

  } catch (error) {
    console.error('Error fetching board by slug:', error)
    return NextResponse.json(
      { error: 'Error interno del servidor' },
      { status: 500 }
    )
  }
}