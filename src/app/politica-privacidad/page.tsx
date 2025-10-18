'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ShieldCheckIcon, UserIcon, EyeIcon, LockClosedIcon } from '@heroicons/react/24/outline';

export default function PrivacyPolicyPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-electric-blue rounded-full">
              <ShieldCheckIcon className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Política de Privacidad</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            En TulBrand nos comprometemos a proteger tu privacidad y garantizar el uso responsable de tus datos personales.
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          {/* Introducción */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <UserIcon className="w-6 h-6 mr-2 text-electric-blue" />
              1. Introducción
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                TulBrand ("nosotros", "nuestro" o "la empresa") se compromete a proteger y respetar tu privacidad.
                Esta Política de Privacidad explica cómo recopilamos, usamos, almacenamos y protegemos tu información
                personal cuando visitas nuestro sitio web <strong>www.tulbrand.com</strong> o utilizas nuestros servicios.
              </p>
              <p>
                Al utilizar nuestro sitio web, aceptas las prácticas descritas en esta política. Si no estás de acuerdo
                con alguna parte de esta política, te recomendamos que no utilices nuestros servicios.
              </p>
            </div>
          </section>

          {/* Información que recopilamos */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <EyeIcon className="w-6 h-6 mr-2 text-electric-blue" />
              2. Información que Recopilamos
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">2.1 Información que nos proporcionas directamente:</h3>
              <ul>
                <li><strong>Datos de contacto:</strong> nombre, correo electrónico, teléfono, empresa</li>
                <li><strong>Información del proyecto:</strong> detalles sobre tus necesidades de desarrollo web</li>
                <li><strong>Comunicaciones:</strong> mensajes que nos envías a través de formularios de contacto</li>
                <li><strong>Newsletter:</strong> dirección de correo electrónico para suscripciones</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">2.2 Información recopilada automáticamente:</h3>
              <ul>
                <li><strong>Datos de navegación:</strong> páginas visitadas, tiempo de permanencia, origen de la visita</li>
                <li><strong>Información técnica:</strong> dirección IP, tipo de navegador, sistema operativo</li>
                <li><strong>Cookies:</strong> identificadores únicos para mejorar tu experiencia de usuario</li>
                <li><strong>Analytics:</strong> datos estadísticos sobre el uso del sitio web</li>
              </ul>
            </div>
          </section>

          {/* Cómo utilizamos la información */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Cómo Utilizamos tu Información</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Utilizamos tu información personal para los siguientes propósitos:</p>
              <ul>
                <li><strong>Prestación de servicios:</strong> desarrollar proyectos web y proporcionar soporte técnico</li>
                <li><strong>Comunicación:</strong> responder a consultas y mantener contacto sobre proyectos</li>
                <li><strong>Marketing:</strong> enviar información sobre nuestros servicios (solo con tu consentimiento)</li>
                <li><strong>Mejora del sitio:</strong> analizar el uso para optimizar la experiencia del usuario</li>
                <li><strong>Cumplimiento legal:</strong> cumplir con obligaciones legales y regulatorias</li>
                <li><strong>Seguridad:</strong> proteger nuestros sistemas y prevenir actividades fraudulentas</li>
              </ul>
            </div>
          </section>

          {/* Base legal */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Base Legal para el Tratamiento</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Procesamos tu información personal basándonos en:</p>
              <ul>
                <li><strong>Consentimiento:</strong> cuando has dado tu consentimiento explícito</li>
                <li><strong>Ejecución de contrato:</strong> para cumplir con acuerdos de servicios</li>
                <li><strong>Interés legítimo:</strong> para mejorar nuestros servicios y comunicación</li>
                <li><strong>Cumplimiento legal:</strong> para cumplir con obligaciones legales</li>
              </ul>
            </div>
          </section>

          {/* Compartir información */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Compartir tu Información</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>No vendemos, alquilamos ni compartimos tu información personal con terceros, excepto en los siguientes casos:</p>
              <ul>
                <li><strong>Proveedores de servicios:</strong> empresas que nos ayudan a operar nuestro negocio (hosting, analytics)</li>
                <li><strong>Requisitos legales:</strong> cuando la ley nos obliga a divulgar información</li>
                <li><strong>Protección de derechos:</strong> para proteger nuestros derechos legales o seguridad</li>
                <li><strong>Consentimiento:</strong> cuando has dado tu consentimiento explícito</li>
              </ul>
            </div>
          </section>

          {/* Cookies */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">6. Cookies y Tecnologías Similares</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Utilizamos cookies y tecnologías similares para:</p>
              <ul>
                <li><strong>Funcionalidad:</strong> recordar tus preferencias y configuraciones</li>
                <li><strong>Analytics:</strong> entender cómo interactúas con nuestro sitio</li>
                <li><strong>Marketing:</strong> mostrar contenido relevante y medir efectividad</li>
              </ul>
              <p>
                Puedes controlar el uso de cookies a través de tu navegador.
                Para más información, consulta nuestra <a href="/politica-cookies" className="text-electric-blue hover:underline">Política de Cookies</a>.
              </p>
            </div>
          </section>

          {/* Seguridad */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <LockClosedIcon className="w-6 h-6 mr-2 text-electric-blue" />
              7. Seguridad de los Datos
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Implementamos medidas de seguridad técnicas y organizativas apropiadas para proteger tu información:</p>
              <ul>
                <li><strong>Cifrado:</strong> uso de SSL/TLS para transmisión segura de datos</li>
                <li><strong>Acceso limitado:</strong> solo personal autorizado puede acceder a datos personales</li>
                <li><strong>Monitoreo:</strong> vigilancia continua de sistemas para detectar vulnerabilidades</li>
                <li><strong>Backups seguros:</strong> copias de seguridad encriptadas y almacenadas de forma segura</li>
              </ul>
            </div>
          </section>

          {/* Retención de datos */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Retención de Datos</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Conservamos tu información personal solo durante el tiempo necesario para:</p>
              <ul>
                <li>Cumplir con los propósitos para los que fue recopilada</li>
                <li>Satisfacer requisitos legales, contables o de reporte</li>
                <li>Resolver disputas y hacer cumplir acuerdos</li>
              </ul>
              <p>
                Los períodos específicos de retención varían según el tipo de información y el propósito de procesamiento.
              </p>
            </div>
          </section>

          {/* Derechos del usuario */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Tus Derechos</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Tienes los siguientes derechos sobre tu información personal:</p>
              <ul>
                <li><strong>Acceso:</strong> solicitar información sobre el procesamiento de tus datos</li>
                <li><strong>Rectificación:</strong> corregir información inexacta o incompleta</li>
                <li><strong>Eliminación:</strong> solicitar la eliminación de tus datos (derecho al olvido)</li>
                <li><strong>Limitación:</strong> restringir el procesamiento en ciertas circunstancias</li>
                <li><strong>Portabilidad:</strong> recibir tus datos en formato estructurado</li>
                <li><strong>Oposición:</strong> oponerte al procesamiento para marketing directo</li>
                <li><strong>Retirar consentimiento:</strong> retirar el consentimiento en cualquier momento</li>
              </ul>
              <p>
                Para ejercer estos derechos, contáctanos en <strong>privacidad@tulbrand.com</strong>
              </p>
            </div>
          </section>

          {/* Menores de edad */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">10. Menores de Edad</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Nuestros servicios no están dirigidos a menores de 18 años. No recopilamos conscientemente
                información personal de menores de edad. Si descubrimos que hemos recopilado información
                de un menor, la eliminaremos inmediatamente.
              </p>
            </div>
          </section>

          {/* Transferencias internacionales */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Transferencias Internacionales</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Algunos de nuestros proveedores de servicios pueden estar ubicados fuera de Colombia.
                Cuando transferimos datos internacionalmente, nos aseguramos de que existan salvaguardas
                adecuadas para proteger tu información.
              </p>
            </div>
          </section>

          {/* Cambios a la política */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Cambios a esta Política</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Podemos actualizar esta Política de Privacidad ocasionalmente. Te notificaremos sobre
                cambios significativos publicando la nueva política en nuestro sitio web y actualizando
                la fecha de "última actualización".
              </p>
            </div>
          </section>

          {/* Contacto */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Contacto</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Si tienes preguntas sobre esta Política de Privacidad o el procesamiento de tus datos, contáctanos:</p>
              <div className="bg-gray-50 p-4 rounded-lg mt-4">
                <p className="mb-2"><strong>TulBrand</strong></p>
                <p className="mb-2">Email: <a href="mailto:privacidad@tulbrand.com" className="text-electric-blue hover:underline">privacidad@tulbrand.com</a></p>
                <p className="mb-2">Teléfono: <a href="tel:+573001234567" className="text-electric-blue hover:underline">+57 300 123 4567</a></p>
                <p>Dirección: Medellín, Colombia</p>
              </div>
            </div>
          </section>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <div className="bg-electric-blue rounded-xl p-8 text-white">
            <h3 className="text-xl font-semibold mb-4">¿Tienes dudas sobre nuestras políticas?</h3>
            <p className="mb-6 opacity-90">
              Estamos aquí para ayudarte. Contáctanos si necesitas aclaraciones sobre cómo manejamos tu información.
            </p>
            <a
              href="/contacto"
              className="inline-flex items-center px-6 py-3 bg-white text-electric-blue rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Contactar
            </a>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}