import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../../../lib/auth';
import fs from 'fs';
import path from 'path';

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'ai-settings.json');

interface AISettings {
  pexelsApiKey?: string;
  autoSelectImages: boolean;
}

async function checkAuth(request: NextRequest) {
  const token = request.cookies.get('auth-token')?.value;

  if (!token) {
    return { error: 'Not authenticated', status: 401 };
  }

  const payload = verifyToken(token);

  if (!payload || (payload.role !== 'ADMIN' && payload.role !== 'SUPER_ADMIN')) {
    return { error: 'Insufficient permissions', status: 403 };
  }

  return { userId: payload.userId };
}

function loadSettings(): AISettings | null {
  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
      return JSON.parse(data);
    }
  } catch (error) {
    console.error('Error loading AI settings:', error);
  }
  return null;
}

export interface PexelsPhoto {
  id: number;
  width: number;
  height: number;
  url: string;
  photographer: string;
  photographer_url: string;
  photographer_id: number;
  avg_color: string;
  src: {
    original: string;
    large2x: string;
    large: string;
    medium: string;
    small: string;
    portrait: string;
    landscape: string;
    tiny: string;
  };
  liked: boolean;
  alt: string;
}

export interface PexelsSearchResponse {
  total_results: number;
  page: number;
  per_page: number;
  photos: PexelsPhoto[];
  next_page?: string;
}

export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const settings = loadSettings();

    if (!settings || !settings.pexelsApiKey) {
      return NextResponse.json(
        { error: 'Pexels API key not configured' },
        { status: 400 }
      );
    }

    const { searchParams } = new URL(request.url);
    const query = searchParams.get('query');
    const page = searchParams.get('page') || '1';
    const perPage = searchParams.get('per_page') || '15';

    if (!query) {
      return NextResponse.json(
        { error: 'Search query is required' },
        { status: 400 }
      );
    }

    // Search photos on Pexels
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&page=${page}&per_page=${perPage}`,
      {
        headers: {
          'Authorization': settings.pexelsApiKey
        }
      }
    );

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Pexels API error:', errorData);

      return NextResponse.json(
        { error: 'Failed to search images on Pexels' },
        { status: 500 }
      );
    }

    const data: PexelsSearchResponse = await response.json();

    return NextResponse.json({
      success: true,
      data: {
        total_results: data.total_results,
        page: data.page,
        per_page: data.per_page,
        photos: data.photos.map(photo => ({
          id: photo.id,
          width: photo.width,
          height: photo.height,
          url: photo.url,
          photographer: photo.photographer,
          photographer_url: photo.photographer_url,
          avg_color: photo.avg_color,
          src: photo.src,
          alt: photo.alt
        })),
        next_page: data.next_page
      }
    });

  } catch (error) {
    console.error('Error searching Pexels images:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}