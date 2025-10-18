'use client';

import Link from 'next/link';
import Image from 'next/image';
import {
  MapPinIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Main Footer Content */}
        <div className="py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <div className="flex items-center mb-4">
              <Image
                src="/images/logo-white.png"
                alt="TulBrand"
                width={120}
                height={40}
                className="h-8 w-auto"
              />
            </div>
            <p className="text-gray-300 text-sm mb-6 leading-relaxed">
              Transformamos ideas en experiencias digitales excepcionales.
              Especialistas en desarrollo web, diseño UX/UI y estrategias digitales.
            </p>
            <div className="space-y-3">
              <div className="flex items-center text-sm text-gray-300">
                <MapPinIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                <span>Medellín, Colombia</span>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <PhoneIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                <a href="tel:+573001234567" className="hover:text-electric-blue transition-colors">
                  +57 300 123 4567
                </a>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <EnvelopeIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                <a href="mailto:info@tulbrand.com" className="hover:text-electric-blue transition-colors">
                  info@tulbrand.com
                </a>
              </div>
              <div className="flex items-center text-sm text-gray-300">
                <GlobeAltIcon className="w-4 h-4 mr-2 flex-shrink-0" />
                <a href="https://tulbrand.com" className="hover:text-electric-blue transition-colors">
                  www.tulbrand.com
                </a>
              </div>
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Servicios</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/servicios/desarrollo-web" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Desarrollo Web
                </Link>
              </li>
              <li>
                <Link href="/servicios/diseno-ux-ui" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Diseño UX/UI
                </Link>
              </li>
              <li>
                <Link href="/servicios/ecommerce" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  E-commerce
                </Link>
              </li>
              <li>
                <Link href="/servicios/marketing-digital" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Marketing Digital
                </Link>
              </li>
              <li>
                <Link href="/servicios/consultoria" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Consultoría Digital
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Empresa</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/nosotros" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Sobre Nosotros
                </Link>
              </li>
              <li>
                <Link href="/equipo" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Nuestro Equipo
                </Link>
              </li>
              <li>
                <Link href="/blog" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Blog
                </Link>
              </li>
              <li>
                <Link href="/casos-exito" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Casos de Éxito
                </Link>
              </li>
              <li>
                <Link href="/contacto" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Contacto
                </Link>
              </li>
            </ul>
          </div>

          {/* Legal & Resources */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Legal y Recursos</h3>
            <ul className="space-y-2">
              <li>
                <Link href="/politica-privacidad" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Política de Privacidad
                </Link>
              </li>
              <li>
                <Link href="/terminos-condiciones" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Términos y Condiciones
                </Link>
              </li>
              <li>
                <Link href="/politica-cookies" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Política de Cookies
                </Link>
              </li>
              <li>
                <Link href="/aviso-legal" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Aviso Legal
                </Link>
              </li>
              <li>
                <Link href="/faq" className="text-gray-300 hover:text-electric-blue transition-colors text-sm">
                  Preguntas Frecuentes
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Social Media & Newsletter */}
        <div className="border-t border-gray-800 py-8">
          <div className="flex flex-col lg:flex-row justify-between items-center space-y-4 lg:space-y-0">
            {/* Social Media */}
            <div className="flex items-center space-x-4">
              <span className="text-sm text-gray-400">Síguenos:</span>
              <div className="flex space-x-3">
                <a
                  href="https://linkedin.com/company/tulbrand"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-electric-blue transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
                <a
                  href="https://instagram.com/tulbrand"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-electric-blue transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                  </svg>
                </a>
                <a
                  href="https://twitter.com/tulbrand"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-electric-blue transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                <a
                  href="https://facebook.com/tulbrand"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 bg-gray-800 rounded-full flex items-center justify-center hover:bg-electric-blue transition-colors"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
                  </svg>
                </a>
              </div>
            </div>

            {/* Newsletter */}
            <div className="flex flex-col sm:flex-row items-center space-y-2 sm:space-y-0 sm:space-x-4">
              <span className="text-sm text-gray-400">Suscríbete a nuestro newsletter:</span>
              <div className="flex">
                <input
                  type="email"
                  placeholder="tu-email@ejemplo.com"
                  className="bg-gray-800 text-white px-3 py-2 rounded-l-lg focus:outline-none focus:ring-2 focus:ring-electric-blue text-sm"
                />
                <button className="bg-electric-blue text-white px-4 py-2 rounded-r-lg hover:bg-blue-600 transition-colors text-sm">
                  Suscribirse
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 py-6">
          <div className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
            <div className="text-sm text-gray-400 text-center md:text-left">
              © {currentYear} TulBrand. Todos los derechos reservados.
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-400">
              <Link href="/mapa-sitio" className="hover:text-electric-blue transition-colors">
                Mapa del Sitio
              </Link>
              <Link href="/accesibilidad" className="hover:text-electric-blue transition-colors">
                Accesibilidad
              </Link>
              <div className="flex items-center">
                <span className="mr-2">Hecho con</span>
                <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M3.172 5.172a4 4 0 015.656 0L10 6.343l1.172-1.171a4 4 0 115.656 5.656L10 17.657l-6.828-6.829a4 4 0 010-5.656z" clipRule="evenodd" />
                </svg>
                <span className="ml-2">en Colombia</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}