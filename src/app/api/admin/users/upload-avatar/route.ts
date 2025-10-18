import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../../lib/auth'
import { prisma } from '../../../../../../lib/prisma'
import fs from 'fs'
import path from 'path'
import crypto from 'crypto'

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

const AVATARS_DIR = path.join(process.cwd(), 'public', 'uploads', 'avatars')

function ensureAvatarsDirectory() {
  if (!fs.existsSync(AVATARS_DIR)) {
    fs.mkdirSync(AVATARS_DIR, { recursive: true })
  }
}

function generateAvatarFilename(userId: string, originalFilename: string): string {
  const extension = path.extname(originalFilename) || '.jpg'
  const hash = crypto.createHash('md5').update(`${userId}-${Date.now()}`).digest('hex').substring(0, 8)
  return `avatar-${userId}-${hash}${extension}`
}

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const formData = await request.formData()
    const file = formData.get('avatar') as File
    const userId = formData.get('userId') as string

    if (!file) {
      return NextResponse.json(
        { error: 'No file provided' },
        { status: 400 }
      )
    }

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Only JPEG, PNG, and WebP are allowed' },
        { status: 400 }
      )
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024 // 5MB
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: 'File too large. Maximum size is 5MB' },
        { status: 400 }
      )
    }

    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatar: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    ensureAvatarsDirectory()

    // Generate filename and save file
    const filename = generateAvatarFilename(userId, file.name)
    const filePath = path.join(AVATARS_DIR, filename)

    const buffer = await file.arrayBuffer()
    const uint8Array = new Uint8Array(buffer)
    fs.writeFileSync(filePath, uint8Array)

    // Remove old avatar if exists
    if (user.avatar && user.avatar.startsWith('/uploads/avatars/')) {
      const oldAvatarPath = path.join(process.cwd(), 'public', user.avatar)
      if (fs.existsSync(oldAvatarPath)) {
        try {
          fs.unlinkSync(oldAvatarPath)
        } catch (error) {
          console.warn('Failed to delete old avatar:', error)
        }
      }
    }

    // Update user avatar in database
    const avatarUrl = `/uploads/avatars/${filename}`
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatar: avatarUrl },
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

    return NextResponse.json({
      success: true,
      user: updatedUser,
      avatarUrl
    })

  } catch (error) {
    console.error('Upload avatar error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function DELETE(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required' },
        { status: 400 }
      )
    }

    // Get user's current avatar
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, avatar: true }
    })

    if (!user) {
      return NextResponse.json(
        { error: 'User not found' },
        { status: 404 }
      )
    }

    // Remove avatar file if exists
    if (user.avatar && user.avatar.startsWith('/uploads/avatars/')) {
      const avatarPath = path.join(process.cwd(), 'public', user.avatar)
      if (fs.existsSync(avatarPath)) {
        try {
          fs.unlinkSync(avatarPath)
        } catch (error) {
          console.warn('Failed to delete avatar file:', error)
        }
      }
    }

    // Update user to remove avatar
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: { avatar: null },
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

    return NextResponse.json({
      success: true,
      user: updatedUser
    })

  } catch (error) {
    console.error('Delete avatar error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}