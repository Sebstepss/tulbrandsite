import { NextRequest, NextResponse } from 'next/server';
import { verifyToken } from '../../../../../../lib/auth';
import fs from 'fs';
import path from 'path';

const SETTINGS_FILE = path.join(process.cwd(), 'data', 'ai-settings.json');

interface AISettings {
  openaiApiKey?: string;
  model: string;
  temperature: number;
  maxTokens: number;
  enabled: boolean;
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

async function selectImageFromPexels(query: string, pexelsApiKey: string): Promise<{ imageUrl: string; photographer: string; photographerUrl: string } | null> {
  try {
    const response = await fetch(
      `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=5&orientation=landscape`,
      {
        headers: {
          'Authorization': pexelsApiKey
        }
      }
    );

    if (!response.ok) {
      console.error('Pexels API error:', response.statusText);
      return null;
    }

    const data = await response.json();

    if (!data.photos || data.photos.length === 0) {
      return null;
    }

    // Select the first high-quality image
    const photo = data.photos[0];
    return {
      imageUrl: photo.src.large,
      photographer: photo.photographer,
      photographerUrl: photo.photographer_url
    };

  } catch (error) {
    console.error('Error fetching image from Pexels:', error);
    return null;
  }
}

function generateSlug(title: string): string {
  return title
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/-+/g, '-') // Replace multiple hyphens with single
    .trim()
    .substring(0, 60); // Limit length
}

function estimateReadingTime(content: string): number {
  const wordsPerMinute = 200;
  const wordCount = content.split(/\s+/).length;
  return Math.ceil(wordCount / wordsPerMinute);
}

function createBlogPrompt(params: {
  prompt: string;
  tone: string;
  length: string;
  language: string;
  category: string;
  includeCode: boolean;
  targetAudience: string;
}): string {
  const { prompt, tone, length, language, category, includeCode, targetAudience } = params;

  const lengthInstructions = {
    corto: '500-800 palabras',
    medio: '800-1200 palabras',
    largo: '1200-2000 palabras',
    extenso: '2000+ palabras'
  };

  const toneInstructions = {
    profesional: 'profesional y formal',
    casual: 'casual y conversacional',
    tecnico: 'técnico y detallado',
    educativo: 'educativo y explicativo',
    persuasivo: 'persuasivo y convincente',
    inspiracional: 'inspiracional y motivador'
  };

  const audienceInstructions = {
    general: 'audiencia general',
    principiantes: 'principiantes en el tema',
    intermedios: 'usuarios con conocimiento intermedio',
    avanzados: 'usuarios avanzados',
    desarrolladores: 'desarrolladores y profesionales técnicos',
    empresarios: 'empresarios y tomadores de decisiones',
    marketers: 'profesionales de marketing y publicidad'
  };

  const basePrompt = `
Eres un experto redactor de contenido digital especializado en crear artículos de blog de alta calidad para la empresa TulBrand, una agencia de desarrollo web y marketing digital.

INSTRUCCIONES ESPECÍFICAS:
- Tema: ${prompt}
- Tono: ${toneInstructions[tone] || 'profesional'}
- Longitud: ${lengthInstructions[length] || '800-1200 palabras'}
- Audiencia: ${audienceInstructions[targetAudience] || 'audiencia general'}
- Idioma: ${language === 'es' ? 'Español' : 'English'}
${category ? `- Categoría sugerida: ${category}` : ''}
${includeCode ? '- INCLUIR ejemplos de código cuando sea relevante' : '- NO incluir código a menos que sea absolutamente necesario'}

ESTRUCTURA REQUERIDA:
1. Título principal optimizado para SEO (H1)
2. Introducción atractiva que enganche al lector
3. Contenido principal bien estructurado con subtítulos (H2, H3)
4. Conclusión con call-to-action hacia TulBrand
5. Meta descripción (máximo 160 caracteres)
6. Lista de 5-8 palabras clave relevantes
7. Lista de 3-5 tags/etiquetas

INSTRUCCIONES CRÍTICAS DE FORMATO HTML:

🚨 IMPORTANTE: Genera SOLO el snippet HTML puro del contenido del artículo. NO incluyas etiquetas contenedoras.

ETIQUETAS HTML CON CLASES TAILWIND OBLIGATORIAS:
- <p class="mb-4 text-gray-700 leading-relaxed">párrafos normales</p>
- <h2 class="text-2xl font-bold text-gray-900 mt-8 mb-4">Títulos principales</h2>
- <h3 class="text-xl font-semibold text-gray-800 mt-6 mb-3">Subtítulos</h3>
- <strong class="font-bold text-gray-900">texto importante</strong>
- <em class="italic text-gray-700">texto con énfasis</em>
- <ul class="list-disc list-inside mb-4 space-y-2 text-gray-700"><li>elementos</li></ul>
- <ol class="list-decimal list-inside mb-4 space-y-2 text-gray-700"><li>elementos</li></ol>
- <blockquote class="border-l-4 border-blue-500 pl-4 py-2 my-6 bg-gray-50 italic text-gray-700">citas</blockquote>
- <span class="bg-yellow-200 px-2 py-1 rounded font-semibold">texto destacado</span>

CAJAS ESPECIALES CON TAILWIND (usar estas clases exactas):
- <div class="bg-blue-50 border border-blue-200 border-l-4 border-l-blue-500 p-4 rounded-lg my-6"><p class="text-blue-800 mb-0">información importante</p></div>
- <div class="bg-cyan-50 border border-cyan-200 border-l-4 border-l-cyan-500 p-4 rounded-lg my-6"><p class="text-cyan-800 mb-0"><strong>💡 Tip:</strong> consejo útil</p></div>
- <div class="bg-yellow-50 border border-yellow-200 border-l-4 border-l-yellow-500 p-4 rounded-lg my-6"><p class="text-yellow-800 mb-0"><strong>⚠️ Importante:</strong> advertencia</p></div>
- <div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-xl text-center my-8"><h3 class="text-xl font-bold mb-3 text-white">Call to action</h3><p class="mb-4 text-blue-100">Texto</p><a href="/contacto" class="inline-block bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">Enlace</a></div>

ESTRUCTURA OBLIGATORIA:
1. Empezar directamente con <p class="mb-4 text-gray-700 leading-relaxed">
2. Mínimo 3 secciones con <h2 class="text-2xl font-bold text-gray-900 mt-8 mb-4">
3. Usar <h3 class="text-xl font-semibold text-gray-800 mt-6 mb-3"> para subsecciones
4. Incluir listas con clases Tailwind
5. Una caja informativa con clases Tailwind
6. Terminar con CTA usando clases Tailwind

EJEMPLO CORRECTO - INICIO DEL SNIPPET:
<p class="mb-4 text-gray-700 leading-relaxed">La introducción del artículo empieza aquí directamente con clases Tailwind...</p>

<h2 class="text-2xl font-bold text-gray-900 mt-8 mb-4">Primera Sección</h2>
<p class="mb-4 text-gray-700 leading-relaxed">Contenido de la primera sección.</p>

<div class="bg-cyan-50 border border-cyan-200 border-l-4 border-l-cyan-500 p-4 rounded-lg my-6">
<p class="text-cyan-800 mb-0"><strong>💡 Tip:</strong> Consejo útil con Tailwind.</p>
</div>

EJEMPLO CORRECTO - FINAL DEL SNIPPET:
<div class="bg-gradient-to-r from-blue-600 to-blue-800 text-white p-6 rounded-xl text-center my-8">
<h3 class="text-xl font-bold mb-3 text-white">¿Necesitas ayuda profesional?</h3>
<p class="mb-4 text-blue-100">TulBrand te ayuda a lograr tus objetivos.</p>
<a href="/contacto" class="inline-block bg-white text-blue-700 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors">Solicitar Consultoría</a>
</div>

❌ PROHIBIDO TOTALMENTE:
- <html>, <body>, <head>, <article>, <section>, <main>, <header>, <footer>
- <div> SIN clases Tailwind (excepto las cajas especiales permitidas)
- Clases CSS personalizadas (.info-box, .tip-box, .cta-section, etc.)
- Estilos inline style=""
- Markdown (##, **, etc.)

✅ OBLIGATORIO - SOLO CLASES TAILWIND:
- Todas las etiquetas DEBEN tener clases Tailwind
- EL CONTENT DEBE SER SNIPPET HTML CON TAILWIND PURO
- Usar exactamente las clases especificadas arriba

RESPONDE EXCLUSIVAMENTE EN FORMATO JSON:
{
  "title": "Título optimizado para SEO",
  "slug": "url-amigable-del-articulo",
  "excerpt": "Resumen atractivo del artículo (2-3 oraciones)",
  "content": "Contenido completo del artículo en HTML profesional y estructurado",
  "category": "Categoría del artículo",
  "tags": ["tag1", "tag2", "tag3", "tag4", "tag5"],
  "metaTitle": "Título para SEO (máximo 60 caracteres)",
  "metaDescription": "Meta descripción para SEO (máximo 160 caracteres)",
  "metaKeywords": ["palabra1", "palabra2", "palabra3", "palabra4", "palabra5"]
}

🔥 VERIFICACIÓN OBLIGATORIA ANTES DE RESPONDER:
- Contenido original, útil y valioso para TulBrand
- Datos actualizados y mejores prácticas del sector
- CRÍTICO: Campo "content" = SOLO snippet HTML puro sin wrapper
- ✅ CORRECTO: "<p>Intro</p><h2>Título</h2><ul><li>Item</li></ul>..."
- ❌ INCORRECTO: "<div><p>Texto</p></div>" o "## Markdown"
- ❌ PROHIBIDO: <html>, <body>, <article>, <section>, wrapper <div>
- ✅ DEBE empezar con <p> y terminar con </div> del cta-section
- HTML listo para insertar directamente en editor
- Sin caracteres extra, saltos de línea innecesarios o formato markdown
`;

  return basePrompt.trim();
}

export async function POST(request: NextRequest) {
  const authCheck = await checkAuth(request);
  if ('error' in authCheck) {
    return NextResponse.json({ error: authCheck.error }, { status: authCheck.status });
  }

  try {
    const settings = loadSettings();

    if (!settings || !settings.enabled) {
      return NextResponse.json(
        { error: 'AI content generation is not enabled' },
        { status: 400 }
      );
    }

    if (!settings.openaiApiKey) {
      return NextResponse.json(
        { error: 'OpenAI API key not configured' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const {
      prompt,
      tone = 'profesional',
      length = 'medio',
      language = 'es',
      category = '',
      includeCode = false,
      targetAudience = 'general'
    } = body;

    if (!prompt || !prompt.trim()) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      );
    }

    // Generate content using OpenAI
    const systemPrompt = createBlogPrompt({
      prompt: prompt.trim(),
      tone,
      length,
      language,
      category,
      includeCode,
      targetAudience
    });

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${settings.openaiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: settings.model,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          }
        ],
        temperature: settings.temperature,
        max_tokens: settings.maxTokens,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.error('OpenAI API error:', errorData);

      return NextResponse.json(
        { error: 'Failed to generate content with AI' },
        { status: 500 }
      );
    }

    const data = await response.json();
    const generatedContent = data.choices[0]?.message?.content;

    if (!generatedContent) {
      return NextResponse.json(
        { error: 'No content generated' },
        { status: 500 }
      );
    }

    // Parse the JSON response from OpenAI
    let parsedContent;
    try {
      // Clean the response in case it has markdown code blocks
      const cleanContent = generatedContent
        .replace(/```json\n?/g, '')
        .replace(/```\n?/g, '')
        .trim();

      parsedContent = JSON.parse(cleanContent);
    } catch (parseError) {
      console.error('Error parsing AI response:', parseError);
      return NextResponse.json(
        { error: 'Failed to parse AI response' },
        { status: 500 }
      );
    }

    // Validate and enhance the parsed content
    const content = {
      title: parsedContent.title || 'Título Generado',
      slug: generateSlug(parsedContent.title || 'titulo-generado'),
      excerpt: parsedContent.excerpt || '',
      content: parsedContent.content || '',
      category: parsedContent.category || category || 'General',
      tags: Array.isArray(parsedContent.tags) ? parsedContent.tags : [],
      metaTitle: parsedContent.metaTitle || parsedContent.title || '',
      metaDescription: parsedContent.metaDescription || parsedContent.excerpt || '',
      metaKeywords: Array.isArray(parsedContent.metaKeywords) ? parsedContent.metaKeywords : [],
      readingTime: estimateReadingTime(parsedContent.content || ''),
      image: '' as string,
      imagePhotographer: '' as string,
      imagePhotographerUrl: '' as string
    };

    // Auto-select image from Pexels if enabled
    if (settings.autoSelectImages && settings.pexelsApiKey) {
      const imageQuery = parsedContent.title || prompt || category || 'business technology';
      const selectedImage = await selectImageFromPexels(imageQuery, settings.pexelsApiKey);

      if (selectedImage) {
        content.image = selectedImage.imageUrl;
        content.imagePhotographer = selectedImage.photographer;
        content.imagePhotographerUrl = selectedImage.photographerUrl;
      }
    }

    return NextResponse.json({
      success: true,
      content
    });

  } catch (error) {
    console.error('Error generating blog content:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}