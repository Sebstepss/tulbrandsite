import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '../../../../../lib/auth'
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

interface FileItem {
  name: string
  type: 'file' | 'folder'
  size?: number
  lastModified?: Date
  extension?: string
  path: string
  url?: string
}

function getFileInfo(filePath: string, relativePath: string): FileItem {
  const stats = fs.statSync(filePath)
  const name = path.basename(filePath)
  const isDirectory = stats.isDirectory()

  return {
    name,
    type: isDirectory ? 'folder' : 'file',
    size: isDirectory ? undefined : stats.size,
    lastModified: stats.mtime,
    extension: isDirectory ? undefined : path.extname(name).toLowerCase(),
    path: relativePath,
    url: isDirectory ? undefined : `/uploads/${relativePath}`.replace(/\\/g, '/')
  }
}

function getAllFiles(dirPath: string, baseDir: string, maxDepth: number = 3, currentDepth: number = 0): FileItem[] {
  const items: FileItem[] = []

  try {
    // Prevent infinite recursion
    if (currentDepth >= maxDepth) {
      return items
    }

    const files = fs.readdirSync(dirPath)

    for (const file of files) {
      // Skip hidden files and system files
      if (file.startsWith('.') || file.startsWith('$')) {
        continue
      }

      const filePath = path.join(dirPath, file)
      const relativePath = path.relative(baseDir, filePath)

      try {
        const fileInfo = getFileInfo(filePath, relativePath)
        items.push(fileInfo)

        if (fileInfo.type === 'folder') {
          items.push(...getAllFiles(filePath, baseDir, maxDepth, currentDepth + 1))
        }
      } catch (error) {
        console.error(`Error reading file ${filePath}:`, error)
      }
    }
  } catch (error) {
    console.error(`Error reading directory ${dirPath}:`, error)
  }

  return items
}

export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request)
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status })
  }

  try {
    const { searchParams } = new URL(request.url)
    const folder = searchParams.get('folder') || ''
    const search = searchParams.get('search') || ''
    const type = searchParams.get('type') || 'all' // all, images, documents, videos

    console.log('Media API - Request params:', { folder, search, type })

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const targetDir = folder ? path.join(uploadsDir, folder) : uploadsDir

    console.log('Media API - Directories:', { uploadsDir, targetDir })

    if (!fs.existsSync(uploadsDir)) {
      console.log('Media API - Creating uploads directory')
      fs.mkdirSync(uploadsDir, { recursive: true })
    }

    if (!fs.existsSync(targetDir)) {
      console.log('Media API - Target directory not found:', targetDir)
      return NextResponse.json({ error: 'Folder not found' }, { status: 404 })
    }

    let items: FileItem[] = []

    if (search) {
      console.log('Media API - Searching for:', search)
      // Search through all files with limited depth
      items = getAllFiles(uploadsDir, uploadsDir, 2)
        .filter(item => item.name.toLowerCase().includes(search.toLowerCase()))
    } else {
      console.log('Media API - Listing files in folder:', targetDir)
      // List files in specific folder only (no recursion)
      const files = fs.readdirSync(targetDir)
      items = files
        .filter(file => !file.startsWith('.') && !file.startsWith('$'))
        .map(file => {
          const filePath = path.join(targetDir, file)
          const relativePath = folder ? path.join(folder, file) : file
          return getFileInfo(filePath, relativePath)
        })
    }

    // Filter by type
    if (type !== 'all') {
      const imageExts = ['.jpg', '.jpeg', '.png', '.gif', '.webp', '.svg', '.bmp']
      const videoExts = ['.mp4', '.avi', '.mov', '.wmv', '.flv', '.webm']
      const documentExts = ['.pdf', '.doc', '.docx', '.txt', '.rtf', '.xls', '.xlsx', '.ppt', '.pptx']

      items = items.filter(item => {
        if (item.type === 'folder') return true
        if (!item.extension) return false

        switch (type) {
          case 'images':
            return imageExts.includes(item.extension)
          case 'videos':
            return videoExts.includes(item.extension)
          case 'documents':
            return documentExts.includes(item.extension)
          default:
            return true
        }
      })
    }

    console.log('Media API - Items after filtering:', items.length)

    // Sort: folders first, then by name
    items.sort((a, b) => {
      if (a.type === 'folder' && b.type === 'file') return -1
      if (a.type === 'file' && b.type === 'folder') return 1
      return a.name.localeCompare(b.name)
    })

    console.log('Media API - Returning response with', items.length, 'items')
    return NextResponse.json({ items, currentPath: folder })
  } catch (error) {
    console.error('Media GET error:', error)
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
    const formData = await request.formData()
    const files = formData.getAll('files') as File[]
    const folder = formData.get('folder') as string || ''

    if (!files || files.length === 0) {
      return NextResponse.json({ error: 'No files provided' }, { status: 400 })
    }

    const uploadsDir = path.join(process.cwd(), 'public', 'uploads')
    const targetDir = folder ? path.join(uploadsDir, folder) : uploadsDir

    if (!fs.existsSync(targetDir)) {
      fs.mkdirSync(targetDir, { recursive: true })
    }

    const uploadedFiles: FileItem[] = []

    for (const file of files) {
      if (!file.name || file.size === 0) continue

      const fileName = file.name
      const filePath = path.join(targetDir, fileName)

      // Check if file already exists
      if (fs.existsSync(filePath)) {
        return NextResponse.json(
          { error: `File "${fileName}" already exists` },
          { status: 400 }
        )
      }

      const bytes = await file.arrayBuffer()
      const buffer = Buffer.from(bytes)

      fs.writeFileSync(filePath, buffer)

      const relativePath = folder ? path.join(folder, fileName) : fileName
      const fileInfo = getFileInfo(filePath, relativePath)
      uploadedFiles.push(fileInfo)
    }

    return NextResponse.json({
      message: 'Files uploaded successfully',
      files: uploadedFiles
    })
  } catch (error) {
    console.error('Media POST error:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}