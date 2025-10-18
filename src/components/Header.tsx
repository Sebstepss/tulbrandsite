'use client';

import { useAuth } from '../contexts/AuthContext';
import UserNavigation from './UserNavigation';
import Link from 'next/link';

export default function Header() {
  const { user } = useAuth();

  return (
    <header className="bg-deep-black text-white py-4 px-6 shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Link href="/">
            <img
              src="/images/logo_tulbrand.svg"
              alt="TulBrand Logo"
              className="h-12 w-auto cursor-pointer"
            />
          </Link>
        </div>

        <nav className="hidden md:flex items-center space-x-8">
          <a href="#servicios" className="hover:text-electric-blue transition-colors">
            Servicios
          </a>
          <a href="#about" className="hover:text-electric-blue transition-colors">
            Nosotros
          </a>
          <a href="#portfolio" className="hover:text-electric-blue transition-colors">
            Portfolio
          </a>
          <a href="/blog" className="hover:text-electric-blue transition-colors">
            Blog
          </a>
          <a href="#contacto" className="bg-electric-blue text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition-colors">
            Contacto
          </a>

          {/* User Navigation - only visible when logged in */}
          {user && (
            <div className="ml-4">
              <UserNavigation />
            </div>
          )}

          {/* Login button - only visible when NOT logged in */}
          {!user && (
            <Link href="/admin/login" className="bg-gray-700 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors">
              Iniciar Sesión
            </Link>
          )}
        </nav>

        <button className="md:hidden text-white">
          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
      </div>
    </header>
  );
}