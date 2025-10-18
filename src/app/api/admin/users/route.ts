import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../lib/auth'
import { prisma } from '../../../../../lib/prisma'
import bcrypt from 'bcryptjs'

async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    return { error: 'Not authenticated', status: 401 }
  }

  const payload = verifyToken(token)

  if (!payload || (payload.role !== 'ADMIN' && payload.role !== 'SUPER_ADMIN')) {
    return { error: 'Insufficient permissions', status: 403 }
  }

  return { userId: payload.userId, role: payload.role }
}

export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const role = searchParams.get('role')

    const where: any = {}
    if (role) where.role = role

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        phone: true,
        address: true,
        website: true,
        socialLinks: true,
        title: true,
        company: true,
        skills: true,
        experience: true,
        role: true,
        isActive: true,
        isPublic: true,
        lastLoginAt: true,
        emailVerifiedAt: true,
        createdAt: true,
        updatedAt: true
      }
    })

    return NextResponse.json({ users })
  } catch (error) {
    console.error('Get users error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  if (authCheck.role !== 'SUPER_ADMIN') {
    return NextResponse.json({ error: 'Only super admins can create users' }, { status: 403 })
  }

  try {
    const data = await request.json()
    const {
      name,
      email,
      password,
      role,
      username,
      bio,
      phone,
      address,
      website,
      title,
      company,
      skills,
      experience,
      isActive,
      isPublic
    } = data

    if (!name || !email || !password) {
      return NextResponse.json(
        { error: 'Name, email, and password are required' },
        { status: 400 }
      )
    }

    if (!email.includes('@')) {
      return NextResponse.json(
        { error: 'Invalid email format' },
        { status: 400 }
      )
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: 'Password must be at least 6 characters' },
        { status: 400 }
      )
    }

    const existingUser = await prisma.user.findUnique({
      where: { email }
    })

    if (existingUser) {
      return NextResponse.json(
        { error: 'A user with this email already exists' },
        { status: 400 }
      )
    }

    const hashedPassword = await bcrypt.hash(password, 12)

    const user = await prisma.user.create({
      data: {
        name,
        email,
        password: hashedPassword,
        role: role || 'USER',
        username: username || null,
        bio: bio || null,
        phone: phone || null,
        address: address || null,
        website: website || null,
        title: title || null,
        company: company || null,
        skills: skills || [],
        experience: experience || null,
        isActive: isActive !== undefined ? isActive : true,
        isPublic: isPublic !== undefined ? isPublic : false
      },
      select: {
        id: true,
        name: true,
        email: true,
        username: true,
        avatar: true,
        bio: true,
        phone: true,
        address: true,
        website: true,
        title: true,
        company: true,
        skills: true,
        experience: true,
        role: true,
        isActive: true,
        isPublic: true,
        createdAt: true,
        updatedAt: true
      }
    })

    return NextResponse.json({ user }, { status: 201 })
  } catch (error) {
    console.error('Create user error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}