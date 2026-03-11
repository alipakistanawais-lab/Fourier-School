'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

const primaryNavigation = [
  { name: 'Home', href: '/' },
  { name: 'Academics', href: '/academic-programs' },
  { name: 'Admissions', href: '/admissions' },
  { name: 'Contact', href: '/contact' }
];

const moreNavigation = [
  { name: 'About', href: '/overview' },
  { name: 'News', href: '/news' },
  { name: 'Events', href: '/events' },
  { name: 'Fees Structure', href: '/fees-structure' },
  { name: 'Facilities', href: '/facilities' },
  { name: 'Faculty', href: '/faculty' },
  { name: 'Student Life', href: '/student-life' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'FAQ', href: '/faq' },
  { name: 'Careers', href: '/careers' },
  { name: 'Alumni Success', href: '/alumni-success' },
  { name: 'Help & Support', href: '/help-support' }
];

const portalNavigation = [
  { name: 'Admin Login', href: '/admin/login' },
  { name: 'Teacher Login', href: '/teacher/login' },
  { name: 'Student Login', href: '/student/login' },
  { name: 'Parent Login', href: '/parent/login' }
];

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [mobileMoreOpen, setMobileMoreOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };
    
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setMobileMoreOpen(false);
  }, [pathname]);

  const normalizePath = (value: string) => {
    if (!value) {
      return '/';
    }

    if (value.length > 1 && value.endsWith('/')) {
      return value.slice(0, -1);
    }

    return value;
  };

  const isActive = (href: string) => {
    const currentPath = normalizePath(pathname || '/');
    const targetPath = normalizePath(href);

    if (targetPath === '/') {
      return currentPath === '/';
    }

    return currentPath === targetPath || currentPath.startsWith(`${targetPath}/`);
  };

  const toggleMobileMenu = () => {
    setMobileMenuOpen((prev) => !prev);
  };

  return (
    <header 
      data-nav-version="2026-03-09-responsive-nav-v4"
      className={`fixed top-0 left-0 right-0 z-50 px-2 sm:px-4 lg:px-6 pt-1.5 sm:pt-2 transition-all duration-300 ease-out ${
        isScrolled 
          ? 'drop-shadow-lg'
          : ''
      }`}
    >
      <nav className={`max-w-7xl mx-auto px-2.5 sm:px-4 lg:px-6 rounded-xl sm:rounded-2xl border transition-all duration-300 ${
        isScrolled
          ? 'bg-royal-purple-700/90 backdrop-blur-xl border-white/15 shadow-xl shadow-royal-purple-900/25'
          : 'bg-royal-purple-600/95 border-white/10'
      }`}>
        <div className="flex items-center justify-between h-14 sm:h-16">
          
          {/* Logo and School Name */}
          <Link 
            href="/" 
            className="flex items-center space-x-2 sm:space-x-3 group min-w-0"
          >
            <div className="relative flex items-center">
              <div className="w-8 h-8 sm:w-10 sm:h-10 bg-white rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/30 overflow-hidden">
                <Image
                  src="/images/logo1.jpg"
                  alt="Fourier School Logo"
                  width={34}
                  height={34}
                  className="object-contain"
                  priority
                />
              </div>
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-school-yellow-400 rounded-full"></div>
            </div>
            <div className="min-w-0">
              <h1 className="text-white font-bold text-[11px] sm:text-lg lg:text-xl leading-tight truncate">
                <span className="sm:hidden">Fourier School</span>
                <span className="hidden sm:inline">Fourier International School</span>
              </h1>
              <p className="text-white/80 text-xs hidden md:block font-medium">Excellence • Integrity • Innovation</p>
            </div>
          </Link>

          <div className="hidden xl:flex items-center gap-1.5 bg-white/5 rounded-xl px-2 py-1 border border-white/10">
            {primaryNavigation.map((item) => (
              <Link
                key={item.name}
                href={item.href}
                className={`relative px-3 py-2 text-sm font-medium rounded-lg group transform-gpu transition-all duration-300 ease-out hover:-translate-y-0.5 ${
                  isActive(item.href)
                    ? 'text-school-yellow-300 bg-white/15'
                    : 'text-white/95 hover:text-school-yellow-300 hover:bg-white/10'
                }`}
              >
                <span className="relative z-10">{item.name}</span>
                <div className={`absolute bottom-0 left-1/2 h-0.5 bg-school-yellow-400 transition-all duration-300 ease-out ${
                  isActive(item.href)
                    ? 'w-6 -translate-x-1/2'
                    : 'w-0 group-hover:w-6 group-hover:-translate-x-1/2'
                }`}></div>
              </Link>
            ))}

            <div className="relative group">
              <button
                type="button"
                className={`px-3 py-2 text-sm font-medium rounded-lg flex items-center gap-2 transition-all duration-300 ${
                  moreNavigation.some((item) => isActive(item.href))
                    ? 'text-school-yellow-300 bg-white/15'
                    : 'text-white/95 hover:text-school-yellow-300 hover:bg-white/10'
                }`}
                aria-label="More pages"
              >
                <span>More</span>
                <span className="transition-transform duration-300 group-hover:rotate-180">▾</span>
              </button>
              <div className="absolute right-0 mt-2 w-56 rounded-xl bg-royal-purple-700 shadow-lg border border-white/10 overflow-hidden opacity-0 invisible translate-y-1 scale-95 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200">
                <div className="py-2">
                  {moreNavigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`block px-4 py-2 text-sm ${
                        isActive(item.href)
                          ? 'text-school-yellow-300 bg-white/10'
                          : 'text-white hover:text-school-yellow-300 hover:bg-white/5'
                      }`}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="hidden xl:flex items-center gap-2">
            <Link
              href="/admissions"
              className="bg-school-yellow-400 text-royal-purple-700 px-5 py-2 rounded-full font-semibold text-sm hover:bg-school-yellow-300 transition-all duration-300"
            >
              Apply Now
            </Link>

            <div className="relative group">
              <button
                type="button"
                className="w-10 h-10 bg-white/10 text-white rounded-full hover:bg-white/20 border border-white/10 flex items-center justify-center transition-all duration-300"
                aria-label="Portal login links"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" strokeWidth="1.8" stroke="currentColor" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 8.25h3m-3 7.5h3m-3-3.75h3M4.5 19.5h15a1.5 1.5 0 001.5-1.5V6a1.5 1.5 0 00-1.5-1.5h-15A1.5 1.5 0 003 6v12a1.5 1.5 0 001.5 1.5zm2.25-9.75a2.25 2.25 0 114.5 0 2.25 2.25 0 01-4.5 0zm4.5 6.75a4.5 4.5 0 10-9 0h9z" />
                </svg>
              </button>
              <div className="absolute right-0 mt-2 w-48 rounded-xl bg-royal-purple-700 shadow-lg border border-white/10 overflow-hidden opacity-0 invisible translate-y-1 scale-95 group-hover:opacity-100 group-hover:visible group-hover:translate-y-0 group-hover:scale-100 transition-all duration-200">
                <div className="py-2">
                  {portalNavigation.map((portal) => (
                    <Link
                      key={portal.name}
                      href={portal.href}
                      className="block px-4 py-2 text-sm text-white hover:text-school-yellow-300 hover:bg-white/5"
                    >
                      {portal.name}
                    </Link>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="xl:hidden flex items-center gap-2">
            <Link
              href="/admissions"
              className="bg-school-yellow-400 text-royal-purple-700 px-2.5 py-1.5 rounded-lg font-semibold text-[11px] hover:bg-school-yellow-300 transition-all duration-300"
            >
              Apply
            </Link>

            <button
              type="button"
              className="relative w-11 h-11 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center text-white hover:bg-white/25 focus:outline-none transition-all duration-300"
              onClick={toggleMobileMenu}
              aria-label="Toggle navigation menu"
              aria-expanded={mobileMenuOpen}
              aria-controls="site-nav-menu"
            >
              <div className="space-y-1.5">
                <div className={`w-6 h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></div>
                <div className={`w-6 h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? 'opacity-0' : ''}`}></div>
                <div className={`w-6 h-0.5 bg-current rounded transition-all duration-300 ${mobileMenuOpen ? '-rotate-45 -translate-y-2' : ''}`}></div>
              </div>
            </button>
          </div>
        </div>
      </nav>

      <div id="site-nav-menu" className={`xl:hidden transition-all duration-300 ease-out overflow-hidden ${
        mobileMenuOpen 
          ? 'max-h-[85vh] opacity-100 visible'
          : 'max-h-0 opacity-0 invisible'
      }`}>
        <div className="mt-2 rounded-xl sm:rounded-2xl bg-royal-purple-700 border border-white/15 shadow-xl">
          <div className="max-w-7xl mx-auto px-3 py-3 space-y-0.5 max-h-[65vh] overflow-y-auto">
            <div className="pb-2 border-b border-white/10 mb-2">
              <p className="px-3 py-2 text-[11px] uppercase tracking-widest text-white/70">Portals</p>
              <div id="mobile-portal-links" className="grid grid-cols-2 gap-2 px-3 pt-1">
                {portalNavigation.map((portal) => (
                  <Link
                    key={portal.name}
                    href={portal.href}
                    className="px-3 py-2 text-xs font-semibold rounded-lg text-center text-white bg-white/10 border border-white/10 hover:text-school-yellow-300 hover:bg-white/15 transition-all duration-300"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setMobileMoreOpen(false);
                    }}
                  >
                    {portal.name.replace(' Login', '')}
                  </Link>
                ))}
              </div>
            </div>
            {primaryNavigation.map((item, index) => (
              <Link
                key={item.name}
                href={item.href}
                className={`block px-3 py-2.5 text-sm font-medium rounded-lg transform-gpu transition-all duration-300 ease-out ${
                  isActive(item.href)
                    ? 'text-school-yellow-300 bg-white/10'
                    : 'text-white hover:text-school-yellow-300 hover:bg-white/5 hover:translate-x-1'
                }`}
                style={{ 
                  transitionDelay: `${index * 50}ms`
                }}
                onClick={() => setMobileMenuOpen(false)}
              >
                {item.name}
              </Link>
            ))}
            <div className="pt-2 border-t border-white/10">
              <button
                type="button"
                className="w-full px-3 py-2.5 text-left text-xs uppercase tracking-widest text-white/70 flex items-center justify-between hover:text-white transition-colors"
                onClick={() => setMobileMoreOpen((prev) => !prev)}
                aria-expanded={mobileMoreOpen}
                aria-controls="mobile-more-links"
              >
                <span>More</span>
                <span className={`transition-transform duration-300 ${mobileMoreOpen ? 'rotate-180' : ''}`}>▾</span>
              </button>
              {mobileMoreOpen && (
                <div id="mobile-more-links" className="space-y-0.5">
                  {moreNavigation.map((item) => (
                    <Link
                      key={item.name}
                      href={item.href}
                      className={`block px-3 py-2.5 text-sm font-medium rounded-lg transition-all duration-300 ease-out ${
                        isActive(item.href)
                          ? 'text-school-yellow-300 bg-white/10'
                          : 'text-white hover:text-school-yellow-300 hover:bg-white/5'
                      }`}
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setMobileMoreOpen(false);
                      }}
                    >
                      {item.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}