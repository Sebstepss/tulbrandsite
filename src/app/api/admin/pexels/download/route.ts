import { NextRequest, NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';

// Import auth function with error handling
let verifyToken: any;
try {
  const authModule = require('../../../../../../lib/auth');
  verifyToken = authModule.verifyToken;
} catch (error) {
  console.error('Failed to import auth module:', error);
  verifyToken = null;
}

const UPLOADS_DIR = path.join(process.cwd(), 'public', 'uploads', 'pexels');

// Ensure uploads/pexels directory exists
function ensurePexelsDirectory() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

async function checkAuth(request: NextRequest) {
  try {
    console.log('checkAuth - Starting authentication check');

    // If verifyToken is not available, allow access (development mode)
    if (!verifyToken) {
      console.log('checkAuth - No auth module, allowing access (dev mode)');
      return { userId: 'dev-user' };
    }

    const token = request.cookies.get('auth-token')?.value;
    console.log('checkAuth - Token received:', token ? 'Present' : 'Missing');

    if (!token) {
      console.log('checkAuth - No token found');
      return { error: 'Not authenticated', status: 401 };
    }

    const payload = verifyToken(token);
    console.log('checkAuth - Token payload:', payload);

    if (!payload) {
      console.log('checkAuth - Invalid token payload');
      return { error: 'Invalid token', status: 401 };
    }

    if (payload.role !== 'ADMIN' && payload.role !== 'SUPER_ADMIN') {
      console.log('checkAuth - Insufficient role:', payload.role);
      return { error: 'Insufficient permissions', status: 403 };
    }

    console.log('checkAuth - Success for user:', payload.userId, 'with role:', payload.role);
    return { userId: payload.userId };
  } catch (error) {
    console.error('checkAuth error:', error);
    return { error: 'Authentication failed', status: 401 };
  }
}

// Generate a safe filename from URL and photographer info
function generateSafeFilename(imageUrl: string, photographer: string, photoId: number): string {
  const urlParts = imageUrl.split('/');
  const originalFilename = urlParts[urlParts.length - 1];

  // Remove query parameters from filename
  const filenameWithoutQuery = originalFilename.split('?')[0];
  const extension = path.extname(filenameWithoutQuery) || '.jpg';

  // Create a hash from photographer and photoId for uniqueness
  const hash = crypto.createHash('md5').update(`${photographer}-${photoId}`).digest('hex').substring(0, 8);

  // Clean photographer name for filename (remove special characters)
  const cleanPhotographer = photographer.replace(/[^a-zA-Z0-9]/g, '-').toLowerCase();

  return `pexels-${cleanPhotographer}-${hash}${extension}`;
}

// Download image from URL and save to local storage
async function downloadImage(imageUrl: string, filename: string): Promise<string> {
  try {
    const response = await fetch(imageUrl);

    if (!response.ok) {
      throw new Error(`Failed to download image: ${response.statusText}`);
    }

    const buffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);

    const filePath = path.join(UPLOADS_DIR, filename);
    fs.writeFileSync(filePath, uint8Array);

    // Return the public URL
    return `/uploads/pexels/${filename}`;
  } catch (error) {
    console.error('Error downloading image:', error);
    throw error;
  }
}

// Download image from URL and save to specific directory
async function downloadImageToPath(imageUrl: string, filename: string, targetDir: string): Promise<string> {
  try {
    console.log('downloadImageToPath - Starting download:', { imageUrl, filename, targetDir });

    const response = await fetch(imageUrl);

    if (!response.ok) {
      console.error('downloadImageToPath - Fetch failed:', response.status, response.statusText);
      throw new Error(`Failed to download image: ${response.statusText}`);
    }

    console.log('downloadImageToPath - Fetch successful, getting buffer...');
    const buffer = await response.arrayBuffer();
    const uint8Array = new Uint8Array(buffer);

    const filePath = path.join(targetDir, filename);
    console.log('downloadImageToPath - Writing to file:', filePath);

    fs.writeFileSync(filePath, uint8Array);

    // Generate the relative path for the URL
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    const relativePath = path.relative(uploadsDir, filePath);

    const publicUrl = `/uploads/${relativePath}`.replace(/\\/g, '/');
    console.log('downloadImageToPath - Success, returning URL:', publicUrl);

    // Return the public URL
    return publicUrl;
  } catch (error) {
    console.error('downloadImageToPath - Error:', error);
    throw error;
  }
}

// Check if image already exists locally
function getExistingImagePath(filename: string): string | null {
  const filePath = path.join(UPLOADS_DIR, filename);
  if (fs.existsSync(filePath)) {
    return `/uploads/pexels/${filename}`;
  }
  return null;
}

export async function POST(request: NextRequest) {
  console.log('Pexels Download API - Starting request');

  // Check authentication first
  try {
    const authCheck = await checkAuth(request);
    console.log('Pexels Download API - Auth check result:', authCheck);

    if ('error' in authCheck) {
      console.log('Pexels Download API - Auth failed:', authCheck.error);
      return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
    }
    console.log('Pexels Download API - Auth successful');
  } catch (authError) {
    console.error('Pexels Download API - Auth error:', authError);
    return NextResponse.json({ error: 'Authentication failed' }, { status: 401 });
  }

  let body;
  try {
    console.log('Pexels Download API - Parsing request body');
    body = await request.json();
    console.log('Pexels Download API - Body parsed successfully:', body);
  } catch (parseError) {
    console.error('Pexels Download API - JSON parse error:', parseError);
    return NextResponse.json({ error: 'Invalid JSON in request body' }, { status: 400 });
  }

  try {
    const { imageUrl, photographer, photoId, photographerUrl, targetPath } = body;

    console.log('Pexels Download API - Request body:', { imageUrl, photographer, photoId, targetPath });

    if (!imageUrl || !photographer || photoId === undefined || photoId === null) {
      console.log('Pexels Download API - Missing required fields');
      return NextResponse.json(
        { error: 'imageUrl, photographer, and photoId are required' },
        { status: 400 }
      );
    }

    // Determine target directory
    const uploadsDir = path.join(process.cwd(), 'public', 'uploads');
    const targetDir = targetPath ? path.join(uploadsDir, targetPath) : UPLOADS_DIR;

    console.log('Pexels Download API - Directories:', { uploadsDir, targetDir, targetPath });

    // Ensure target directory exists
    try {
      if (!fs.existsSync(targetDir)) {
        console.log('Pexels Download API - Creating target directory:', targetDir);
        fs.mkdirSync(targetDir, { recursive: true });
      }
    } catch (dirError) {
      console.error('Pexels Download API - Directory creation error:', dirError);
      return NextResponse.json({ error: 'Failed to create target directory' }, { status: 500 });
    }

    // Generate safe filename
    const filename = generateSafeFilename(imageUrl, photographer, photoId);
    console.log('Pexels Download API - Generated filename:', filename);

    // Check if image already exists in target directory
    const filePath = path.join(targetDir, filename);
    const relativePath = targetPath ? path.join(targetPath, filename) : path.join('pexels', filename);
    const existingUrl = `/uploads/${relativePath}`.replace(/\\/g, '/');

    console.log('Pexels Download API - File paths:', { filePath, relativePath, existingUrl });

    // Check if file already exists
    try {
      if (fs.existsSync(filePath)) {
        console.log('Pexels Download API - File already exists, returning cached');
        return NextResponse.json({
          success: true,
          localUrl: existingUrl,
          filename,
          cached: true,
          photographer,
          photographerUrl
        });
      }
    } catch (fileCheckError) {
      console.error('Pexels Download API - File check error:', fileCheckError);
      // Continue with download attempt
    }

    console.log('Pexels Download API - Downloading image...');
    // Download and save the image to target directory
    const localUrl = await downloadImageToPath(imageUrl, filename, targetDir);

    console.log('Pexels Download API - Image downloaded to:', localUrl);

    // Save metadata in a JSON file
    const metadataPath = path.join(targetDir, `${path.parse(filename).name}.meta.json`);
    const metadata = {
      originalUrl: imageUrl,
      photographer,
      photographerUrl,
      photoId,
      downloadedAt: new Date().toISOString(),
      filename
    };

    // Save metadata (non-critical, don't fail if this doesn't work)
    try {
      console.log('Pexels Download API - Saving metadata to:', metadataPath);
      fs.writeFileSync(metadataPath, JSON.stringify(metadata, null, 2));
      console.log('Pexels Download API - Metadata saved successfully');
    } catch (metadataError) {
      console.warn('Pexels Download API - Failed to save metadata (non-critical):', metadataError);
    }

    console.log('Pexels Download API - Success, returning response');
    return NextResponse.json({
      success: true,
      localUrl,
      filename,
      cached: false,
      photographer,
      photographerUrl
    });

  } catch (error) {
    console.error('Pexels Download API - Error:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    return NextResponse.json(
      { error: 'Internal server error', details: error instanceof Error ? error.message : 'Unknown error' },
      { status: 500 }
    );
  }
}

// GET endpoint to list cached Pexels images
export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    ensurePexelsDirectory();

    const files = fs.readdirSync(UPLOADS_DIR);
    const imageFiles = files.filter(file =>
      !file.endsWith('.meta.json') &&
      /\.(jpg|jpeg|png|gif|webp)$/i.test(file)
    );

    const images = imageFiles.map(filename => {
      const metadataPath = path.join(UPLOADS_DIR, `${path.parse(filename).name}.meta.json`);
      let metadata = null;

      if (fs.existsSync(metadataPath)) {
        try {
          const metadataContent = fs.readFileSync(metadataPath, 'utf8');
          metadata = JSON.parse(metadataContent);
        } catch (error) {
          console.warn(`Failed to parse metadata for ${filename}:`, error);
        }
      }

      const filePath = path.join(UPLOADS_DIR, filename);
      const stats = fs.statSync(filePath);

      return {
        filename,
        localUrl: `/uploads/pexels/${filename}`,
        size: stats.size,
        lastModified: stats.mtime,
        photographer: metadata?.photographer || 'Unknown',
        photographerUrl: metadata?.photographerUrl || '',
        originalUrl: metadata?.originalUrl || '',
        photoId: metadata?.photoId || null,
        downloadedAt: metadata?.downloadedAt || stats.birthtime
      };
    });

    // Sort by download date (newest first)
    images.sort((a, b) => new Date(b.downloadedAt).getTime() - new Date(a.downloadedAt).getTime());

    return NextResponse.json({
      success: true,
      images,
      count: images.length
    });

  } catch (error) {
    console.error('Error listing cached Pexels images:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}