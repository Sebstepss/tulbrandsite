'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { CogIcon, ChartBarIcon, MegaphoneIcon, ShieldCheckIcon } from '@heroicons/react/24/outline';

export default function CookiePolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-electric-blue rounded-full">
              <CogIcon className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Política de Cookies</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Información detallada sobre cómo utilizamos las cookies y tecnologías similares en nuestro sitio web para mejorar tu experiencia de usuario.
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          {/* Qué son las cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <CogIcon className="w-6 h-6 mr-2 text-electric-blue" />
              1. ¿Qué son las Cookies?
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Las cookies son pequeños archivos de texto que se almacenan en tu dispositivo (ordenador, tablet, móvil)
                cuando visitas nuestro sitio web. Estas cookies nos permiten reconocer tu dispositivo y recordar cierta
                información sobre tu visita, como tus preferencias de idioma y otras configuraciones.
              </p>
              <p>
                Las cookies pueden ser "persistentes" (permanecen en tu dispositivo durante un período determinado) o
                "de sesión" (se eliminan cuando cierras el navegador). También pueden ser "propias" (establecidas por
                TulBrand) o "de terceros" (establecidas por otros servicios que utilizamos).
              </p>
            </div>
          </section>

          {/* Cómo utilizamos las cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. ¿Cómo Utilizamos las Cookies?</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Utilizamos cookies para varios propósitos importantes:</p>
              <ul>
                <li><strong>Funcionalidad:</strong> hacer que nuestro sitio web funcione correctamente</li>
                <li><strong>Preferencias:</strong> recordar tus configuraciones y preferencias</li>
                <li><strong>Seguridad:</strong> proteger contra actividades fraudulentas</li>
                <li><strong>Análisis:</strong> entender cómo interactúas con nuestro sitio</li>
                <li><strong>Marketing:</strong> mostrar contenido relevante y medir efectividad</li>
              </ul>
            </div>
          </section>

          {/* Tipos de cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Tipos de Cookies que Utilizamos</h2>

            {/* Cookies esenciales */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <ShieldCheckIcon className="w-5 h-5 mr-2 text-green-500" />
                3.1 Cookies Esenciales
              </h3>
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <p className="text-green-800 mb-2 font-medium">Estas cookies son necesarias para el funcionamiento básico del sitio web.</p>
                <div className="text-sm text-green-700">
                  <p><strong>Finalidad:</strong> Autenticación, seguridad, navegación básica</p>
                  <p><strong>Duración:</strong> Sesión o hasta 1 año</p>
                  <p><strong>Control:</strong> No se pueden desactivar sin afectar la funcionalidad del sitio</p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Cookie</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Propósito</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-gray-700">
                    <tr className="border-t">
                      <td className="px-4 py-2 font-mono">auth-token</td>
                      <td className="px-4 py-2">Autenticación de usuario</td>
                      <td className="px-4 py-2">7 días</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-mono">session-id</td>
                      <td className="px-4 py-2">Identificación de sesión</td>
                      <td className="px-4 py-2">Sesión</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-mono">csrf-token</td>
                      <td className="px-4 py-2">Protección contra ataques CSRF</td>
                      <td className="px-4 py-2">Sesión</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cookies de rendimiento */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <ChartBarIcon className="w-5 h-5 mr-2 text-blue-500" />
                3.2 Cookies de Rendimiento y Análisis
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-blue-800 mb-2 font-medium">Nos ayudan a entender cómo los visitantes utilizan nuestro sitio web.</p>
                <div className="text-sm text-blue-700">
                  <p><strong>Finalidad:</strong> Análisis de tráfico, mejora de rendimiento, optimización UX</p>
                  <p><strong>Duración:</strong> Hasta 2 años</p>
                  <p><strong>Control:</strong> Puedes desactivarlas sin afectar la funcionalidad básica</p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Servicio</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Cookies</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Propósito</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-gray-700">
                    <tr className="border-t">
                      <td className="px-4 py-2 font-semibold">Google Analytics</td>
                      <td className="px-4 py-2 font-mono">_ga, _ga_*, _gid</td>
                      <td className="px-4 py-2">Análisis de tráfico web</td>
                      <td className="px-4 py-2">2 años / 24 horas</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-semibold">Hotjar</td>
                      <td className="px-4 py-2 font-mono">_hjid, _hjFirstSeen</td>
                      <td className="px-4 py-2">Mapas de calor y grabaciones</td>
                      <td className="px-4 py-2">1 año</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Cookies de marketing */}
            <div className="mb-8">
              <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
                <MegaphoneIcon className="w-5 h-5 mr-2 text-purple-500" />
                3.3 Cookies de Marketing y Publicidad
              </h3>
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <p className="text-purple-800 mb-2 font-medium">Se utilizan para mostrarte anuncios relevantes y medir la efectividad de nuestras campañas.</p>
                <div className="text-sm text-purple-700">
                  <p><strong>Finalidad:</strong> Publicidad personalizada, retargeting, medición de conversiones</p>
                  <p><strong>Duración:</strong> Hasta 2 años</p>
                  <p><strong>Control:</strong> Puedes desactivarlas completamente</p>
                </div>
              </div>
              <div className="mt-4 overflow-x-auto">
                <table className="min-w-full border border-gray-200 rounded-lg">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Servicio</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Cookies</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Propósito</th>
                      <th className="px-4 py-2 text-left text-sm font-medium text-gray-900">Duración</th>
                    </tr>
                  </thead>
                  <tbody className="text-sm text-gray-700">
                    <tr className="border-t">
                      <td className="px-4 py-2 font-semibold">Google Ads</td>
                      <td className="px-4 py-2 font-mono">_gcl_au, _gcl_aw</td>
                      <td className="px-4 py-2">Conversiones y remarketing</td>
                      <td className="px-4 py-2">90 días</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-semibold">Facebook Pixel</td>
                      <td className="px-4 py-2 font-mono">_fbp, _fbc</td>
                      <td className="px-4 py-2">Medición y optimización de anuncios</td>
                      <td className="px-4 py-2">90 días</td>
                    </tr>
                    <tr className="border-t">
                      <td className="px-4 py-2 font-semibold">LinkedIn Ads</td>
                      <td className="px-4 py-2 font-mono">_li_ss, li_mc</td>
                      <td className="px-4 py-2">Publicidad B2B</td>
                      <td className="px-4 py-2">30 días</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </section>

          {/* Control de cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Cómo Controlar las Cookies</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">4.1 Configuración en nuestro sitio web</h3>
              <p>
                Puedes gestionar tus preferencias de cookies utilizando nuestro panel de configuración de cookies,
                disponible en la parte inferior de nuestro sitio web. Desde allí puedes:
              </p>
              <ul>
                <li>Aceptar o rechazar categorías específicas de cookies</li>
                <li>Ver información detallada sobre cada tipo de cookie</li>
                <li>Cambiar tus preferencias en cualquier momento</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">4.2 Configuración del navegador</h3>
              <p>También puedes controlar las cookies directamente desde tu navegador:</p>
              <ul>
                <li><strong>Chrome:</strong> Configuración → Privacidad y seguridad → Cookies y otros datos de sitios</li>
                <li><strong>Firefox:</strong> Opciones → Privacidad y seguridad → Cookies y datos del sitio</li>
                <li><strong>Safari:</strong> Preferencias → Privacidad → Cookies y datos de sitios web</li>
                <li><strong>Edge:</strong> Configuración → Cookies y permisos de sitio → Cookies y datos almacenados</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">4.3 Herramientas de terceros</h3>
              <p>Para cookies de servicios específicos, puedes usar estas herramientas:</p>
              <ul>
                <li><strong>Google Analytics:</strong> <a href="https://tools.google.com/dlpage/gaoptout" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline">Google Analytics Opt-out</a></li>
                <li><strong>Google Ads:</strong> <a href="https://adssettings.google.com/" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline">Configuración de anuncios de Google</a></li>
                <li><strong>Facebook:</strong> <a href="https://www.facebook.com/settings?tab=ads" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline">Configuración de anuncios de Facebook</a></li>
              </ul>
            </div>
          </section>

          {/* Consecuencias de deshabilitar */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Consecuencias de Deshabilitar las Cookies</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
                <h4 className="font-semibold text-yellow-800 mb-2">⚠️ Importante:</h4>
                <p className="text-yellow-700 text-sm">
                  Deshabilitar ciertas cookies puede afectar tu experiencia en nuestro sitio web.
                </p>
              </div>

              <h3 className="text-lg font-semibold text-gray-900">Si deshabilitas cookies esenciales:</h3>
              <ul>
                <li>No podrás iniciar sesión en áreas privadas</li>
                <li>Los formularios pueden no funcionar correctamente</li>
                <li>Perderás configuraciones personalizadas</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">Si deshabilitas cookies de análisis:</h3>
              <ul>
                <li>No podremos mejorar la experiencia del usuario</li>
                <li>Tendremos menos información sobre problemas técnicos</li>
                <li>La optimización del sitio será menos efectiva</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">Si deshabilitas cookies de marketing:</h3>
              <ul>
                <li>Verás anuncios menos relevantes</li>
                <li>Pueden aparecer anuncios repetitivos</li>
                <li>No podremos medir la efectividad de nuestras campañas</li>
              </ul>
            </div>
          </section>

          {/* Cookies de terceros */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Cookies de Terceros</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Nuestro sitio web utiliza servicios de terceros que pueden establecer sus propias cookies.
                Estos servicios tienen sus propias políticas de privacidad y términos de uso:
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Google Services</h4>
                  <p className="text-sm text-gray-600 mb-2">Analytics, Ads, reCAPTCHA</p>
                  <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline text-sm">
                    Política de Privacidad →
                  </a>
                </div>
                <div className="border border-gray-200 rounded-lg p-4">
                  <h4 className="font-semibold text-gray-900 mb-2">Facebook/Meta</h4>
                  <p className="text-sm text-gray-600 mb-2">Pixel, Conversions API</p>
                  <a href="https://www.facebook.com/privacy/policy/" target="_blank" rel="noopener noreferrer" className="text-electric-blue hover:underline text-sm">
                    Política de Datos →
                  </a>
                </div>
              </div>
            </div>
          </section>

          {/* Actualizaciones */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Actualizaciones de esta Política</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Podemos actualizar esta Política de Cookies ocasionalmente para reflejar cambios en nuestras
                prácticas o por razones operativas, legales o regulatorias.
              </p>
              <p>
                Te notificaremos sobre cambios significativos a través de:
              </p>
              <ul>
                <li>Una notificación prominente en nuestro sitio web</li>
                <li>Un mensaje en nuestro banner de cookies</li>
                <li>Correo electrónico a usuarios registrados</li>
              </ul>
            </div>
          </section>

          {/* Contacto */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Contacto</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Si tienes preguntas sobre nuestra Política de Cookies, contáctanos:</p>
              <div className="bg-gray-50 p-4 rounded-lg mt-4">
                <p className="mb-2"><strong>TulBrand</strong></p>
                <p className="mb-2">Email: <a href="mailto:privacidad@tulbrand.com" className="text-electric-blue hover:underline">privacidad@tulbrand.com</a></p>
                <p className="mb-2">Teléfono: <a href="tel:+573001234567" className="text-electric-blue hover:underline">+57 300 123 4567</a></p>
                <p>Dirección: Medellín, Colombia</p>
              </div>
            </div>
          </section>
        </div>

        {/* Cookie Settings CTA */}
        <div className="text-center mt-12">
          <div className="bg-electric-blue rounded-xl p-8 text-white">
            <h3 className="text-xl font-semibold mb-4">Gestiona tus Preferencias de Cookies</h3>
            <p className="mb-6 opacity-90">
              Puedes cambiar tus preferencias de cookies en cualquier momento desde nuestro panel de configuración.
            </p>
            <button
              onClick={() => {
                // Aquí iría la función para abrir el panel de cookies
                alert('Aquí se abriría el panel de configuración de cookies');
              }}
              className="inline-flex items-center px-6 py-3 bg-white text-electric-blue rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Configurar Cookies
            </button>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}