import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../../../lib/auth';
import fs from 'fs';
import path from 'path';

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'ai-settings.json');

// Ensure data directory exists
function ensureDataDirectory() {
  const dataDir = path.dirname(SETTINGS_FILE);
  if (!fs.existsSync(dataDir)) {
    fs.mkdirSync(dataDir, { recursive: true });
  }
}

interface AISettings {
  openaiApiKey?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  enabled: boolean;
  pexelsApiKey?: string;
  autoSelectImages: boolean;
  downloadPexelsImages: boolean;
}

const defaultSettings: AISettings = {
  model: 'gpt-4',
  temperature: 0.7,
  maxTokens: 2000,
  enabled: false,
  autoSelectImages: false,
  downloadPexelsImages: false
};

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

function loadSettings(): AISettings {
  ensureDataDirectory();

  try {
    if (fs.existsSync(SETTINGS_FILE)) {
      const data = fs.readFileSync(SETTINGS_FILE, 'utf8');
      return { ...defaultSettings, ...JSON.parse(data) };
    }
  } catch (error) {
    console.error('Error loading AI settings:', error);
  }

  return defaultSettings;
}

function saveSettings(settings: AISettings): void {
  ensureDataDirectory();

  try {
    fs.writeFileSync(SETTINGS_FILE, JSON.stringify(settings, null, 2));
  } catch (error) {
    console.error('Error saving AI settings:', error);
    throw error;
  }
}

export async function GET(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const settings = loadSettings();

    // Never return the actual API keys, just indicate if they exist
    const safeSettings = {
      ...settings,
      openaiApiKey: settings.openaiApiKey ? '••••••••••••••••' : '',
      pexelsApiKey: settings.pexelsApiKey ? '••••••••••••••••' : ''
    };

    return NextResponse.json({ settings: safeSettings });
  } catch (error) {
    console.error('Error fetching AI settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const body = await request.json();
    const currentSettings = loadSettings();

    const updatedSettings: AISettings = {
      model: body.model || currentSettings.model,
      temperature: typeof body.temperature === 'number' ? body.temperature : currentSettings.temperature,
      maxTokens: typeof body.maxTokens === 'number' ? body.maxTokens : currentSettings.maxTokens,
      enabled: typeof body.enabled === 'boolean' ? body.enabled : currentSettings.enabled,
      autoSelectImages: typeof body.autoSelectImages === 'boolean' ? body.autoSelectImages : currentSettings.autoSelectImages,
      downloadPexelsImages: typeof body.downloadPexelsImages === 'boolean' ? body.downloadPexelsImages : currentSettings.downloadPexelsImages
    };

    // Only update API keys if new ones are provided
    if (body.openaiApiKey && body.openaiApiKey !== '••••••••••••••••') {
      updatedSettings.openaiApiKey = body.openaiApiKey;
    } else {
      updatedSettings.openaiApiKey = currentSettings.openaiApiKey;
    }

    if (body.pexelsApiKey && body.pexelsApiKey !== '••••••••••••••••') {
      updatedSettings.pexelsApiKey = body.pexelsApiKey;
    } else {
      updatedSettings.pexelsApiKey = currentSettings.pexelsApiKey;
    }

    saveSettings(updatedSettings);

    return NextResponse.json({
      message: 'Settings saved successfully',
      settings: {
        ...updatedSettings,
        openaiApiKey: updatedSettings.openaiApiKey ? '••••••••••••••••' : '',
        pexelsApiKey: updatedSettings.pexelsApiKey ? '••••••••••••••••' : ''
      }
    });
  } catch (error) {
    console.error('Error saving AI settings:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}