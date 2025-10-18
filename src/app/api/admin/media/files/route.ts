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
        { error: 'File name contains invalid characters' },
        { status: 400 }
      )
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const oldFilePath = path.join(uploadsDir, oldPath)
    const parentDir = path.dirname(oldFilePath)
    const oldExtension = path.extname(oldPath)
    const newFileName = newName.endsWith(oldExtension) ? newName : newName + oldExtension
    const newFilePath = path.join(parentDir, newFileName)

    if (!fs.existsSync(oldFilePath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const stats = fs.statSync(oldFilePath)
    if (stats.isDirectory()) {
      return NextResponse.json({ error: 'Path is a directory, not a file' }, { status: 400 })
    }

    if (fs.existsSync(newFilePath)) {
      return NextResponse.json(
        { error: 'A file with that name already exists' },
        { status: 400 }
      )
    }

    fs.renameSync(oldFilePath, newFilePath)

    const newPath = path.relative(uploadsDir, newFilePath)

    return NextResponse.json({
      message: 'File renamed successfully',
      newPath: newPath.replace(/\\/g, '/'),
      newUrl: `/uploads/${newPath.replace(/\\/g, '/')}`
    })
  } catch (error) {
    console.error('Rename file error:', error)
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
    const filePath = searchParams.get('path')

    if (!filePath) {
      return NextResponse.json({ error: 'File path is required' }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const targetPath = path.join(uploadsDir, filePath)

    if (!fs.existsSync(targetPath)) {
      return NextResponse.json({ error: 'File not found' }, { status: 404 })
    }

    const stats = fs.statSync(targetPath)
    if (stats.isDirectory()) {
      return NextResponse.json({ error: 'Path is a directory, not a file' }, { status: 400 })
    }

    fs.unlinkSync(targetPath)

    return NextResponse.json({ message: 'File deleted successfully' })
  } catch (error) {
    console.error('Delete file error:', error)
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

  try {
    const { sourcePath, destinationFolder, newName } = await request.json()

    if (!sourcePath || !destinationFolder) {
      return NextResponse.json(
        { error: 'Source path and destination folder are required' },
        { status: 400 }
      )
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const sourceFilePath = path.join(uploadsDir, sourcePath)
    const destDir = path.join(uploadsDir, destinationFolder)

    const fileName = newName || path.basename(sourcePath)
    const destFilePath = path.join(destDir, fileName)

    if (!fs.existsSync(sourceFilePath)) {
      return NextResponse.json({ error: 'Source file not found' }, { status: 404 })
    }

    if (!fs.existsSync(destDir)) {
      return NextResponse.json({ error: 'Destination folder not found' }, { status: 404 })
    }

    if (fs.existsSync(destFilePath)) {
      return NextResponse.json(
        { error: 'A file with that name already exists in destination' },
        { status: 400 }
      )
    }

    // Copy file
    fs.copyFileSync(sourceFilePath, destFilePath)

    const newPath = path.relative(uploadsDir, destFilePath)

    return NextResponse.json({
      message: 'File copied successfully',
      newPath: newPath.replace(/\\/g, '/'),
      newUrl: `/uploads/${newPath.replace(/\\/g, '/')}`
    })
  } catch (error) {
    console.error('Copy file error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}