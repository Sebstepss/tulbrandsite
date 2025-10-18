'use client';

import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { DocumentTextIcon, ExclamationTriangleIcon, CurrencyDollarIcon, ScaleIcon } from '@heroicons/react/24/outline';

export default function TermsConditionsPage() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex justify-center mb-6">
            <div className="p-4 bg-electric-blue rounded-full">
              <DocumentTextIcon className="w-12 h-12 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-gray-900 mb-4">Términos y Condiciones</h1>
          <p className="text-xl text-gray-600 max-w-2xl mx-auto">
            Estas condiciones rigen el uso de nuestros servicios y establecen los derechos y obligaciones entre TulBrand y nuestros clientes.
          </p>
          <p className="text-sm text-gray-500 mt-4">
            Última actualización: {new Date().toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>

        {/* Content */}
        <div className="bg-white rounded-xl shadow-lg p-8 space-y-8">
          {/* Aceptación */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <ScaleIcon className="w-6 h-6 mr-2 text-electric-blue" />
              1. Aceptación de los Términos
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Al acceder y utilizar el sitio web de TulBrand (www.tulbrand.com) y nuestros servicios,
                aceptas estar sujeto a estos Términos y Condiciones y todas las leyes y regulaciones aplicables.
                Si no estás de acuerdo con alguno de estos términos, no debes utilizar nuestros servicios.
              </p>
              <p>
                Estos términos se aplican a todos los usuarios del sitio web, incluidos visitantes, clientes y colaboradores.
              </p>
            </div>
          </section>

          {/* Definiciones */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">2. Definiciones</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <ul>
                <li><strong>"TulBrand"</strong> o "nosotros" se refiere a la empresa TulBrand y sus servicios</li>
                <li><strong>"Cliente"</strong> se refiere a cualquier persona o entidad que contrate nuestros servicios</li>
                <li><strong>"Servicios"</strong> incluye desarrollo web, diseño UX/UI, e-commerce, marketing digital y consultoría</li>
                <li><strong>"Sitio web"</strong> se refiere a www.tulbrand.com y todos sus subdominios</li>
                <li><strong>"Proyecto"</strong> se refiere a cualquier trabajo específico acordado entre TulBrand y el Cliente</li>
              </ul>
            </div>
          </section>

          {/* Servicios */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">3. Descripción de Servicios</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>TulBrand ofrece los siguientes servicios profesionales:</p>
              <ul>
                <li><strong>Desarrollo Web:</strong> creación de sitios web, aplicaciones web y sistemas personalizados</li>
                <li><strong>Diseño UX/UI:</strong> diseño de interfaces de usuario y experiencia de usuario</li>
                <li><strong>E-commerce:</strong> desarrollo de tiendas online y plataformas de comercio electrónico</li>
                <li><strong>Marketing Digital:</strong> estrategias digitales, SEO, SEM y redes sociales</li>
                <li><strong>Consultoría Digital:</strong> asesoramiento estratégico en transformación digital</li>
              </ul>
              <p>
                Los detalles específicos de cada servicio se definen en propuestas y contratos individuales.
              </p>
            </div>
          </section>

          {/* Proceso de contratación */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">4. Proceso de Contratación</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">4.1 Cotización y Propuesta</h3>
              <ul>
                <li>Todas las cotizaciones son válidas por 30 días desde su emisión</li>
                <li>Las propuestas detallan alcance, cronograma, entregables y costos</li>
                <li>Los precios pueden variar según cambios en el alcance del proyecto</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">4.2 Aceptación y Contrato</h3>
              <ul>
                <li>La aceptación de la propuesta constituye un acuerdo vinculante</li>
                <li>Se requiere la firma de un contrato para proyectos superiores a $2,000 USD</li>
                <li>El inicio del trabajo está sujeto al pago del anticipo acordado</li>
              </ul>
            </div>
          </section>

          {/* Obligaciones del cliente */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">5. Obligaciones del Cliente</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>El Cliente se compromete a:</p>
              <ul>
                <li><strong>Información:</strong> proporcionar información completa y precisa sobre el proyecto</li>
                <li><strong>Materiales:</strong> entregar contenidos, imágenes y materiales necesarios en tiempo oportuno</li>
                <li><strong>Feedback:</strong> revisar y aprobar entregables dentro de los plazos establecidos</li>
                <li><strong>Accesos:</strong> proporcionar accesos necesarios a sistemas, dominios y hosting</li>
                <li><strong>Pagos:</strong> realizar pagos según los términos acordados</li>
                <li><strong>Comunicación:</strong> mantener canales de comunicación abiertos durante el proyecto</li>
              </ul>
            </div>
          </section>

          {/* Pagos y facturación */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <CurrencyDollarIcon className="w-6 h-6 mr-2 text-electric-blue" />
              6. Pagos y Facturación
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">6.1 Términos de Pago</h3>
              <ul>
                <li>Se requiere un anticipo del 50% para iniciar cualquier proyecto</li>
                <li>El saldo se paga al completar el proyecto o según el cronograma acordado</li>
                <li>Los pagos tienen un plazo máximo de 15 días calendarios</li>
                <li>Pagos tardíos pueden generar intereses del 2% mensual</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">6.2 Métodos de Pago</h3>
              <ul>
                <li>Transferencia bancaria</li>
                <li>Tarjetas de crédito y débito</li>
                <li>PayPal y otras plataformas digitales</li>
                <li>Efectivo (solo para montos menores a $500 USD)</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">6.3 Impuestos</h3>
              <p>
                Todos los precios están sujetos a los impuestos aplicables según la legislación colombiana e internacional.
              </p>
            </div>
          </section>

          {/* Entregables y cronograma */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">7. Entregables y Cronograma</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">7.1 Cronograma</h3>
              <ul>
                <li>Los tiempos de entrega se especifican en cada propuesta</li>
                <li>Los plazos pueden extenderse por causas no imputables a TulBrand</li>
                <li>Cambios en el alcance pueden afectar el cronograma original</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">7.2 Entregables</h3>
              <ul>
                <li>Todos los entregables se especifican en la propuesta del proyecto</li>
                <li>El Cliente tiene 7 días para revisar y solicitar modificaciones</li>
                <li>Se incluyen hasta 3 rondas de revisiones menores sin costo adicional</li>
                <li>Cambios mayores pueden generar costos adicionales</li>
              </ul>
            </div>
          </section>

          {/* Propiedad intelectual */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">8. Propiedad Intelectual</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">8.1 Derechos del Cliente</h3>
              <ul>
                <li>El Cliente obtiene todos los derechos sobre el trabajo finalizado tras el pago completo</li>
                <li>Esto incluye diseños, código y materiales desarrollados específicamente para el proyecto</li>
                <li>No incluye herramientas, frameworks o librerías de terceros</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">8.2 Derechos de TulBrand</h3>
              <ul>
                <li>TulBrand conserva derechos sobre metodologías y conocimientos generales</li>
                <li>Derecho a usar el proyecto en portfolio con autorización del Cliente</li>
                <li>Derecho a reutilizar código genérico en otros proyectos</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">8.3 Materiales de Terceros</h3>
              <p>
                El Cliente es responsable de obtener licencias para materiales de terceros (imágenes, fonts, etc.)
                utilizados en el proyecto.
              </p>
            </div>
          </section>

          {/* Garantías y soporte */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">9. Garantías y Soporte</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">9.1 Garantía</h3>
              <ul>
                <li>Garantizamos que el trabajo estará libre de defectos por 30 días</li>
                <li>La garantía cubre errores de funcionamiento, no cambios de diseño</li>
                <li>Excluye problemas causados por modificaciones del Cliente</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">9.2 Soporte</h3>
              <ul>
                <li>Soporte básico incluido por 30 días después de la entrega</li>
                <li>Soporte extendido disponible mediante contrato de mantenimiento</li>
                <li>Tiempo de respuesta: 24-48 horas en días laborales</li>
              </ul>
            </div>
          </section>

          {/* Limitación de responsabilidad */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
              <ExclamationTriangleIcon className="w-6 h-6 mr-2 text-electric-blue" />
              10. Limitación de Responsabilidad
            </h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                La responsabilidad total de TulBrand, por cualquier reclamo relacionado con nuestros servicios,
                no excederá el monto total pagado por el Cliente para el proyecto específico en cuestión.
              </p>
              <p>TulBrand no será responsable por:</p>
              <ul>
                <li>Daños indirectos, consecuenciales o incidentales</li>
                <li>Pérdida de beneficios, ingresos o datos</li>
                <li>Interrupciones del negocio</li>
                <li>Problemas causados por servicios de terceros (hosting, dominios)</li>
                <li>Cambios en plataformas o tecnologías de terceros</li>
              </ul>
            </div>
          </section>

          {/* Terminación */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">11. Terminación del Contrato</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <h3 className="text-lg font-semibold text-gray-900">11.1 Terminación por el Cliente</h3>
              <ul>
                <li>El Cliente puede terminar el proyecto con 7 días de aviso por escrito</li>
                <li>Debe pagar por todo el trabajo completado hasta la fecha de terminación</li>
                <li>Los anticipos no son reembolsables</li>
              </ul>

              <h3 className="text-lg font-semibold text-gray-900 mt-6">11.2 Terminación por TulBrand</h3>
              <p>TulBrand puede terminar el contrato por:</p>
              <ul>
                <li>Falta de pago después de 15 días del vencimiento</li>
                <li>Incumplimiento material de los términos del contrato</li>
                <li>Comportamiento inapropiado o abusivo hacia nuestro equipo</li>
              </ul>
            </div>
          </section>

          {/* Confidencialidad */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">12. Confidencialidad</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                TulBrand se compromete a mantener la confidencialidad de toda información sensible del Cliente,
                incluyendo pero no limitándose a:
              </p>
              <ul>
                <li>Información comercial y estratégica</li>
                <li>Datos de usuarios y clientes</li>
                <li>Información financiera</li>
                <li>Secretos comerciales y propiedad intelectual</li>
              </ul>
              <p>
                Esta obligación permanece vigente incluso después de la terminación del contrato.
              </p>
            </div>
          </section>

          {/* Fuerza mayor */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">13. Fuerza Mayor</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                TulBrand no será responsable por retrasos o incumplimientos causados por eventos de fuerza mayor,
                incluyendo pero no limitándose a:
              </p>
              <ul>
                <li>Desastres naturales</li>
                <li>Pandemias o emergencias sanitarias</li>
                <li>Conflictos armados o disturbios civiles</li>
                <li>Fallas en infraestructura de internet o telecomunicaciones</li>
                <li>Cambios en regulaciones gubernamentales</li>
              </ul>
            </div>
          </section>

          {/* Ley aplicable */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">14. Ley Aplicable y Jurisdicción</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                Estos términos se rigen por las leyes de la República de Colombia. Cualquier disputa será
                resuelta en los tribunales competentes de Medellín, Colombia.
              </p>
              <p>
                Las partes intentarán resolver cualquier disputa a través de mediación antes de proceder
                con acciones legales.
              </p>
            </div>
          </section>

          {/* Modificaciones */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">15. Modificaciones</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>
                TulBrand se reserva el derecho de modificar estos términos en cualquier momento.
                Los cambios serán notificados a través de nuestro sitio web y por correo electrónico
                a clientes activos.
              </p>
              <p>
                El uso continuado de nuestros servicios después de la notificación constituye
                aceptación de los nuevos términos.
              </p>
            </div>
          </section>

          {/* Contacto */}
          <section>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">16. Información de Contacto</h2>
            <div className="prose prose-lg max-w-none text-gray-700">
              <p>Para preguntas sobre estos términos y condiciones, contáctanos:</p>
              <div className="bg-gray-50 p-4 rounded-lg mt-4">
                <p className="mb-2"><strong>TulBrand</strong></p>
                <p className="mb-2">Email: <a href="mailto:legal@tulbrand.com" className="text-electric-blue hover:underline">legal@tulbrand.com</a></p>
                <p className="mb-2">Teléfono: <a href="tel:+573001234567" className="text-electric-blue hover:underline">+57 300 123 4567</a></p>
                <p>Dirección: Medellín, Colombia</p>
              </div>
            </div>
          </section>
        </div>

        {/* CTA */}
        <div className="text-center mt-12">
          <div className="bg-electric-blue rounded-xl p-8 text-white">
            <h3 className="text-xl font-semibold mb-4">¿Listo para trabajar con nosotros?</h3>
            <p className="mb-6 opacity-90">
              Conoce nuestros servicios y comencemos tu próximo proyecto digital.
            </p>
            <a
              href="/contacto"
              className="inline-flex items-center px-6 py-3 bg-white text-electric-blue rounded-lg font-medium hover:bg-gray-100 transition-colors"
            >
              Solicitar Cotización
            </a>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
}