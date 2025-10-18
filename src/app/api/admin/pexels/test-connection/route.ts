import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../../../lib/auth';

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

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const { apiKey } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' },
        { status: 400 }
      );
    }

    // Test connection to Pexels API
    const response = await fetch('https://api.pexels.com/v1/search?query=technology&per_page=1', {
      headers: {
        'Authorization': apiKey
      }
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('Pexels API error:', errorData);

      return NextResponse.json(
        { error: 'Invalid API key or Pexels API error' },
        { status: 400 }
      );
    }

    const data = await response.json();

    if (!data.photos || !Array.isArray(data.photos)) {
      return NextResponse.json(
        { error: 'Unexpected response from Pexels API' },
        { status: 400 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Pexels API connection successful',
      photosFound: data.photos.length
    });

  } catch (error) {
    console.error('Error testing Pexels connection:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}