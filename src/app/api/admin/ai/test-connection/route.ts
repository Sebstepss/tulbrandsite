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
    const { apiKey, model } = await request.json();

    if (!apiKey) {
      return NextResponse.json(
        { error: 'API key is required' },
        { status: 400 }
      );
    }

    // Test OpenAI connection
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));

      if (response.status === 401) {
        return NextResponse.json(
          { error: 'Invalid API key' },
          { status: 400 }
        );
      }

      return NextResponse.json(
        { error: errorData.error?.message || 'Failed to connect to OpenAI' },
        { status: 400 }
      );
    }

    const modelsData = await response.json();
    const availableModels = modelsData.data.map((model: any) => model.id);

    // Check if the specified model is available
    const modelAvailable = availableModels.includes(model);

    return NextResponse.json({
      success: true,
      message: 'Connection successful',
      modelAvailable,
      availableModels: availableModels.filter((id: string) =>
        id.includes('gpt-3.5') || id.includes('gpt-4')
      ).slice(0, 10) // Limit to first 10 GPT models
    });

  } catch (error) {
    console.error('Error testing OpenAI connection:', error);
    return NextResponse.json(
      { error: 'Failed to test connection' },
      { status: 500 }
    );
  }
}