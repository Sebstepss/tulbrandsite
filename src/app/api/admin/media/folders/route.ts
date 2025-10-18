import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../../lib/auth'
import fs from 'fs'
import path from 'path'

async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    return { error: 'Not authenticated', status: 401 }
  }

  const payload = verifyToken(token)

  if (!payload || (payload.role !== 'ADMIN' && payload.role !== 'SUPER_ADMIN')) {
    return { error: 'Insufficient permissions', status: 403 }
  }

  return { userId: payload.userId }
}

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { name, parent } = await request.json()

    if (!name || typeof name !== 'string') {
      return NextResponse.json({ error: 'Folder name is required' }, { status: 400 })
    }

    // Validate folder name
    const invalidChars = /[<>:"/\\|?*]/
    if (invalidChars.test(name)) {
      return NextResponse.json(
        { error: 'Folder name contains invalid characters' },
        { status: 400 }
      )
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const parentDir = parent ? path.join(uploadsDir, parent) : uploadsDir
    const newFolderPath = path.join(parentDir, name)

    if (!fs.existsSync(parentDir)) {
      return NextResponse.json({ error: 'Parent folder not found' }, { status: 404 })
    }

    if (fs.existsSync(newFolderPath)) {
      return NextResponse.json(
        { error: 'Folder already exists' },
        { status: 400 }
      )
    }

    fs.mkdirSync(newFolderPath, { recursive: true })

    return NextResponse.json({
      message: 'Folder created successfully',
      name,
      path: parent ? path.join(parent, name) : name
    })
  } catch (error) {
    console.error('Create folder error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function PUT(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { oldPath, newName } = await request.json()

    if (!oldPath || !newName) {
      return NextResponse.json(
        { error: 'Both old path and new name are required' },
        { status: 400 }
      )
    }

    // Validate new name
    const invalidChars = /[<>:"/\\|?*]/
    if (invalidChars.test(newName)) {
      return NextResponse.json(
        { error: 'Folder name contains invalid characters' },
        { status: 400 }
      )
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const oldFolderPath = path.join(uploadsDir, oldPath)
    const parentDir = path.dirname(oldFolderPath)
    const newFolderPath = path.join(parentDir, newName)

    if (!fs.existsSync(oldFolderPath)) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 404 })
    }

    if (fs.existsSync(newFolderPath)) {
      return NextResponse.json(
        { error: 'A folder with that name already exists' },
        { status: 400 }
      )
    }

    fs.renameSync(oldFolderPath, newFolderPath)

    const newPath = path.relative(uploadsDir, newFolderPath)

    return NextResponse.json({
      message: 'Folder renamed successfully',
      newPath: newPath.replace(/\\/g, '/')
    })
  } catch (error) {
    console.error('Rename folder error:', error)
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
    const folderPath = searchParams.get('path')

    if (!folderPath) {
      return NextResponse.json({ error: 'Folder path is required' }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const targetPath = path.join(uploadsDir, folderPath)

    if (!fs.existsSync(targetPath)) {
      return NextResponse.json({ error: 'Folder not found' }, { status: 404 })
    }

    const stats = fs.statSync(targetPath)
    if (!stats.isDirectory()) {
      return NextResponse.json({ error: 'Path is not a folder' }, { status: 400 })
    }

    // Check if folder is empty
    const contents = fs.readdirSync(targetPath)
    if (contents.length > 0) {
      return NextResponse.json(
        { error: 'Folder is not empty' },
        { status: 400 }
      )
    }

    fs.rmdirSync(targetPath)

    return NextResponse.json({ message: 'Folder deleted successfully' })
  } catch (error) {
    console.error('Delete folder error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}