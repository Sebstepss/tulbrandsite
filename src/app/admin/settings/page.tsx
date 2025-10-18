'use client';

import { useState, useEffect } from 'react';
import {
  CogIcon,
  SparklesIcon,
  EyeIcon,
  EyeSlashIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';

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

export default function SettingsPage() {
  const [settings, setSettings] = useState<AISettings>({
    openaiApiKey: '',
    model: 'gpt-4',
    temperature: 0.7,
    maxTokens: 2000,
    enabled: false,
    pexelsApiKey: '',
    autoSelectImages: false,
    downloadPexelsImages: false
  });
  const [showApiKey, setShowApiKey] = useState(false);
  const [showPexelsKey, setShowPexelsKey] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testingConnection, setTestingConnection] = useState(false);
  const [testingPexels, setTestingPexels] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [pexelsStatus, setPexelsStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/ai');
      if (response.ok) {
        const data = await response.json();
        setSettings({
          openaiApiKey: data.settings.openaiApiKey ? '••••••••••••••••' : '',
          model: data.settings.model || 'gpt-4',
          temperature: data.settings.temperature || 0.7,
          maxTokens: data.settings.maxTokens || 2000,
          enabled: data.settings.enabled || false,
          pexelsApiKey: data.settings.pexelsApiKey ? '••••••••••••••••' : '',
          autoSelectImages: data.settings.autoSelectImages || false,
          downloadPexelsImages: data.settings.downloadPexelsImages || false
        });
      }
    } catch (error) {
      console.error('Error fetching settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const payload = { ...settings };

      // Si las API keys no han cambiado (siguen siendo asteriscos), no las enviamos
      if (settings.openaiApiKey === '••••••••••••••••') {
        delete payload.openaiApiKey;
      }
      if (settings.pexelsApiKey === '••••••••••••••••') {
        delete payload.pexelsApiKey;
      }

      const response = await fetch('/api/admin/settings/ai', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setMessage('Configuración guardada exitosamente');
        setTimeout(() => setMessage(''), 3000);

        // Actualizar la visualización de las API keys
        if (payload.openaiApiKey) {
          setSettings(prev => ({ ...prev, openaiApiKey: '••••••••••••••••' }));
        }
        if (payload.pexelsApiKey) {
          setSettings(prev => ({ ...prev, pexelsApiKey: '••••••••••••••••' }));
        }
      } else {
        throw new Error('Error al guardar la configuración');
      }
    } catch (error) {
      setMessage('Error al guardar la configuración');
      setTimeout(() => setMessage(''), 3000);
    } finally {
      setSaving(false);
    }
  };

  const testOpenAIConnection = async () => {
    if (!settings.openaiApiKey || settings.openaiApiKey === '••••••••••••••••') {
      setMessage('Por favor, ingresa una API key válida');
      return;
    }

    setTestingConnection(true);
    setConnectionStatus('idle');

    try {
      const response = await fetch('/api/admin/ai/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: settings.openaiApiKey,
          model: settings.model
        }),
      });

      if (response.ok) {
        setConnectionStatus('success');
        setMessage('✅ Conexión exitosa con OpenAI');
      } else {
        setConnectionStatus('error');
        setMessage('❌ Error de conexión con OpenAI');
      }
    } catch (error) {
      setConnectionStatus('error');
      setMessage('❌ Error al probar la conexión');
    } finally {
      setTestingConnection(false);
      setTimeout(() => {
        setConnectionStatus('idle');
        setMessage('');
      }, 5000);
    }
  };

  const testPexelsConnection = async () => {
    if (!settings.pexelsApiKey || settings.pexelsApiKey === '••••••••••••••••') {
      setMessage('Por favor, ingresa una API key de Pexels válida');
      return;
    }

    setTestingPexels(true);
    setPexelsStatus('idle');

    try {
      const response = await fetch('/api/admin/pexels/test-connection', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          apiKey: settings.pexelsApiKey
        }),
      });

      if (response.ok) {
        setPexelsStatus('success');
        setMessage('✅ Conexión exitosa con Pexels');
      } else {
        setPexelsStatus('error');
        setMessage('❌ Error de conexión con Pexels');
      }
    } catch (error) {
      setPexelsStatus('error');
      setMessage('❌ Error al probar la conexión con Pexels');
    } finally {
      setTestingPexels(false);
      setTimeout(() => {
        setPexelsStatus('idle');
        setMessage('');
      }, 5000);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-electric-blue"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center mb-4">
          <CogIcon className="w-8 h-8 text-electric-blue mr-3" />
          <h1 className="text-3xl font-bold text-gray-900">Configuración</h1>
        </div>
        <p className="text-gray-600">
          Configura las opciones de IA para la generación automática de contenido de blog.
        </p>
      </div>

      {/* Message */}
      {message && (
        <div className={`mb-6 p-4 rounded-lg ${
          message.includes('Error') || message.includes('❌')
            ? 'bg-red-50 text-red-800 border border-red-200'
            : 'bg-green-50 text-green-800 border border-green-200'
        }`}>
          {message}
        </div>
      )}

      {/* AI Configuration */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center mb-6">
          <SparklesIcon className="w-6 h-6 text-purple-500 mr-2" />
          <h2 className="text-xl font-semibold text-gray-900">Configuración de IA</h2>
        </div>

        <div className="space-y-6">
          {/* Enable AI */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Habilitar Generación de IA
              </label>
              <p className="text-sm text-gray-500">
                Activa la generación automática de contenido con IA
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.enabled}
                onChange={(e) => setSettings({ ...settings, enabled: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-blue-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-electric-blue"></div>
            </label>
          </div>

          {/* OpenAI API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              OpenAI API Key *
            </label>
            <div className="relative">
              <input
                type={showApiKey ? 'text' : 'password'}
                value={settings.openaiApiKey}
                onChange={(e) => setSettings({ ...settings, openaiApiKey: e.target.value })}
                placeholder="sk-..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent pr-12"
              />
              <button
                type="button"
                onClick={() => setShowApiKey(!showApiKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showApiKey ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Obtén tu API key en{' '}
              <a
                href="https://platform.openai.com/api-keys"
                target="_blank"
                rel="noopener noreferrer"
                className="text-electric-blue hover:underline"
              >
                OpenAI Platform
              </a>
            </p>
          </div>

          {/* Test Connection */}
          <div className="flex items-center space-x-4">
            <button
              onClick={testOpenAIConnection}
              disabled={testingConnection || !settings.openaiApiKey}
              className="inline-flex items-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testingConnection ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Probando...
                </>
              ) : (
                <>
                  <SparklesIcon className="w-4 h-4 mr-2" />
                  Probar Conexión
                </>
              )}
            </button>

            {connectionStatus === 'success' && (
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
            )}
            {connectionStatus === 'error' && (
              <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />
            )}
          </div>

          {/* Model Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Modelo de IA
            </label>
            <select
              value={settings.model}
              onChange={(e) => setSettings({ ...settings, model: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
            >
              <option value="gpt-4">GPT-4 (Recomendado)</option>
              <option value="gpt-4-turbo">GPT-4 Turbo</option>
              <option value="gpt-3.5-turbo">GPT-3.5 Turbo (Más rápido)</option>
            </select>
            <p className="mt-1 text-sm text-gray-500">
              GPT-4 ofrece mejor calidad, GPT-3.5 es más rápido y económico
            </p>
          </div>

          {/* Temperature */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Creatividad (Temperature): {settings.temperature}
            </label>
            <input
              type="range"
              min="0"
              max="1"
              step="0.1"
              value={settings.temperature}
              onChange={(e) => setSettings({ ...settings, temperature: parseFloat(e.target.value) })}
              className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-1">
              <span>Conservador (0.0)</span>
              <span>Balanceado (0.5)</span>
              <span>Creativo (1.0)</span>
            </div>
          </div>

          {/* Max Tokens */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Longitud Máxima (Tokens)
            </label>
            <input
              type="number"
              min="500"
              max="4000"
              step="100"
              value={settings.maxTokens}
              onChange={(e) => setSettings({ ...settings, maxTokens: parseInt(e.target.value) })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-electric-blue focus:border-transparent"
            />
            <p className="mt-1 text-sm text-gray-500">
              Aproximadamente {Math.round(settings.maxTokens * 0.75)} palabras
            </p>
          </div>
        </div>
      </div>

      {/* Pexels Configuration */}
      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <div className="flex items-center mb-6">
          <svg className="w-6 h-6 text-orange-500 mr-2" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
          <h2 className="text-xl font-semibold text-gray-900">Configuración de Imágenes (Pexels)</h2>
        </div>

        <div className="space-y-6">
          {/* Auto Select Images */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Seleccionar Imágenes Automáticamente
              </label>
              <p className="text-sm text-gray-500">
                La IA seleccionará imágenes relevantes de Pexels para cada artículo
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.autoSelectImages}
                onChange={(e) => setSettings({ ...settings, autoSelectImages: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
            </label>
          </div>

          {/* Download Pexels Images */}
          <div className="flex items-center justify-between">
            <div>
              <label className="text-sm font-medium text-gray-700">
                Descargar Imágenes de Pexels
              </label>
              <p className="text-sm text-gray-500">
                Descarga automáticamente las imágenes de Pexels al servidor local para optimizar el rendimiento y reducir las consultas a la API
              </p>
            </div>
            <label className="relative inline-flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={settings.downloadPexelsImages}
                onChange={(e) => setSettings({ ...settings, downloadPexelsImages: e.target.checked })}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-orange-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-orange-500"></div>
            </label>
          </div>

          {/* Pexels API Key */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Pexels API Key *
            </label>
            <div className="relative">
              <input
                type={showPexelsKey ? 'text' : 'password'}
                value={settings.pexelsApiKey}
                onChange={(e) => setSettings({ ...settings, pexelsApiKey: e.target.value })}
                placeholder="API Key de Pexels..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent pr-12"
              />
              <button
                type="button"
                onClick={() => setShowPexelsKey(!showPexelsKey)}
                className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                {showPexelsKey ? (
                  <EyeSlashIcon className="w-5 h-5" />
                ) : (
                  <EyeIcon className="w-5 h-5" />
                )}
              </button>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              Obtén tu API key gratuita en{' '}
              <a
                href="https://www.pexels.com/api/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-orange-500 hover:underline"
              >
                Pexels API
              </a>
            </p>
          </div>

          {/* Test Pexels Connection */}
          <div className="flex items-center space-x-4">
            <button
              onClick={testPexelsConnection}
              disabled={testingPexels || !settings.pexelsApiKey}
              className="inline-flex items-center px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              {testingPexels ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Probando...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                  </svg>
                  Probar Conexión Pexels
                </>
              )}
            </button>

            {pexelsStatus === 'success' && (
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
            )}
            {pexelsStatus === 'error' && (
              <ExclamationTriangleIcon className="w-5 h-5 text-red-500" />
            )}
          </div>
        </div>
      </div>

      {/* Save Button */}
      <div className="flex justify-end">
        <button
          onClick={handleSaveSettings}
          disabled={saving}
          className="inline-flex items-center px-6 py-3 bg-electric-blue text-white rounded-lg hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium"
        >
          {saving ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
              Guardando...
            </>
          ) : (
            <>
              <CogIcon className="w-4 h-4 mr-2" />
              Guardar Configuración
            </>
          )}
        </button>
      </div>

      {/* Usage Tips */}
      <div className="mt-8 bg-blue-50 border border-blue-200 rounded-xl p-6">
        <h3 className="text-lg font-semibold text-blue-900 mb-4">💡 Consejos de Uso</h3>
        <ul className="space-y-2 text-blue-800 text-sm">
          <li>• <strong>Temperature 0.3-0.5:</strong> Para contenido técnico y profesional</li>
          <li>• <strong>Temperature 0.6-0.8:</strong> Para contenido creativo y marketing</li>
          <li>• <strong>GPT-4:</strong> Mejor para artículos largos y contenido complejo</li>
          <li>• <strong>GPT-3.5:</strong> Ideal para generación rápida de ideas y borradores</li>
          <li>• <strong>2000+ tokens:</strong> Recomendado para artículos de blog completos</li>
        </ul>
      </div>
    </div>
  );
}