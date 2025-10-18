'use client';

import { useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '../../contexts/AuthContext';
import UserNavigation from '../../components/UserNavigation';
import { ToastProvider } from '../../contexts/ToastContext';
import { ToastContainer } from '../../components/Toast';
import {
  WrenchScrewdriverIcon,
  BriefcaseIcon,
  DocumentTextIcon,
  UsersIcon,
  UserIcon,
  PhotoIcon,
  CogIcon,
  HomeIcon,
  RectangleGroupIcon
} from '@heroicons/react/24/outline';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, loading, canAccessAdmin } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  const isLoginPage = pathname === '/admin/login';

  useEffect(() => {
    if (isLoginPage) return;

    if (!loading && (!user || !canAccessAdmin())) {
      router.push('/admin/login');
    }
  }, [user, loading, canAccessAdmin, isLoginPage, router]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-electric-blue"></div>
      </div>
    );
  }

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (!user || !canAccessAdmin()) {
    return null;
  }

  const navigation = [
    { name: 'Inicio', href: '/', icon: HomeIcon, external: true },
    { name: 'Workflow', href: '/admin/workflow', icon: RectangleGroupIcon },
    { name: 'Servicios', href: '/admin/services', icon: WrenchScrewdriverIcon },
    { name: 'Portafolio', href: '/admin/portfolio', icon: BriefcaseIcon },
    { name: 'Blog', href: '/admin/blog', icon: DocumentTextIcon },
    { name: 'Media', href: '/admin/media', icon: PhotoIcon },
    { name: 'Team', href: '/admin/team', icon: UsersIcon },
    { name: 'Usuarios', href: '/admin/users', icon: UserIcon },
    { name: 'Configuración', href: '/admin/settings', icon: CogIcon },
  ];

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50">
        {/* Sidebar */}
        <div className="fixed inset-y-0 left-0 z-50 w-64 bg-white shadow-lg">
        <div className="flex flex-col h-full">
          {/* Logo */}
          <div className="flex items-center justify-center h-16 px-4 bg-deep-black">
            <img
              src="/images/logo_tulbrand.svg"
              alt="TulBrand"
              className="h-8 w-auto"
            />
          </div>


          {/* Navigation */}
          <nav className="flex-1 px-4 py-6 space-y-2">
            {navigation.map((item) => {
              const isActive = !item.external && pathname === item.href;
              const IconComponent = item.icon;
              return (
                <Link
                  key={item.name}
                  href={item.href}
                  className={`flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                    isActive
                      ? 'bg-electric-blue text-white'
                      : 'text-gray-700 hover:bg-gray-100'
                  }`}
                  {...(item.external && { target: '_blank' })}
                >
                  <IconComponent className="w-5 h-5 mr-3" />
                  {item.name}
                  {item.external && (
                    <span className="ml-auto text-xs text-gray-400">↗</span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>
      </div>

        {/* Main content */}
        <div className="pl-64">
          {/* Top bar with user navigation and website link */}
          <div className="bg-white border-b border-gray-200 px-8 py-4">
            <div className="flex items-center justify-between">
              <Link
                href="/"
                target="_blank"
                className="inline-flex items-center px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200 transition-colors"
              >
                <HomeIcon className="w-4 h-4 mr-2" />
                Ver Sitio Web
              </Link>
              <UserNavigation />
            </div>
          </div>

          <main className="p-8">
            {children}
          </main>
        </div>

        {/* Toast Container */}
        <ToastContainer />
      </div>
    </ToastProvider>
  );
}