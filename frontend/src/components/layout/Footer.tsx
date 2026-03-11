'use client';
import Link from 'next/link';

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer data-footer-version="2026-03-11-social-links-v4" className="hero-gradient relative overflow-hidden">
      <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-0 right-0 w-96 h-96 bg-school-yellow-400/10 rounded-full blur-3xl"></div>
      
      <div className="container relative z-10">
        <div className="py-12 sm:py-16">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-12">
            
            <div className="lg:col-span-2">
              <div className="flex items-center space-x-3 sm:space-x-4 mb-5 sm:mb-6">
                <div className="relative">
                  <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-br from-white to-school-yellow-100 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-lg">
                    <span className="text-royal-purple-600 font-bold text-lg sm:text-xl">F</span>
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-school-yellow-400 rounded-full"></div>
                </div>
                <div>
                  <span className="font-bold text-lg sm:text-2xl text-white leading-tight">Fourier International School</span>
                  <p className="text-white/80 text-xs sm:text-sm font-medium">Excellence • Integrity • Innovation</p>
                </div>
              </div>
              
              <p className="text-white/90 mb-6 sm:mb-8 max-w-md leading-relaxed text-base sm:text-lg">
                A premier co-educational private institution in Akure, Nigeria. 
                Providing world-class education from ages 1-16 with international curricula 
                and Nigerian cultural values since 2016.
              </p>
              
              <div className="flex space-x-3 sm:space-x-4">
                <a
                  href="https://www.facebook.com/"
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer-when-downgrade"
                  aria-label="Facebook"
                  className="relative z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M22 12c0-5.523-4.477-10-10-10S2 6.477 2 12c0 4.991 3.657 9.128 8.438 9.878v-6.987h-2.54V12h2.54V9.797c0-2.506 1.492-3.89 3.777-3.89 1.094 0 2.238.195 2.238.195v2.46h-1.26c-1.243 0-1.63.771-1.63 1.562V12h2.773l-.443 2.89h-2.33v6.988C18.343 21.128 22 16.991 22 12z"/>
                  </svg>
                </a>
                
                <a
                  href="https://x.com/fourier60970"
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer-when-downgrade"
                  aria-label="Twitter"
                  className="relative z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
                  </svg>
                </a>
                
                <a
                  href="https://www.linkedin.com/feed/"
                  target="_blank"
                  rel="noopener noreferrer"
                  referrerPolicy="no-referrer-when-downgrade"
                  aria-label="LinkedIn"
                  className="relative z-20 w-10 h-10 sm:w-12 sm:h-12 bg-white/10 backdrop-blur-sm rounded-xl flex items-center justify-center text-white hover:bg-white/20 hover:scale-110 transition-all duration-300"
                >
                  <svg className="h-6 w-6" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                </a>
              </div>
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 text-white">Quick Links</h3>
              <ul className="space-y-4">
                <li>
                  <Link href="/overview" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center text-sm sm:text-base">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    School Overview
                  </Link>
                </li>
                <li>
                  <Link href="/academic-programs" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Academic Programs
                  </Link>
                </li>
                <li>
                  <Link href="/admissions" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Admissions
                  </Link>
                </li>
                <li>
                  <Link href="/facilities" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Facilities
                  </Link>
                </li>
                <li>
                  <Link href="/student-life" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Student Life
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href="/help-support" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Help & Support
                  </Link>
                </li>
                <li>
                  <Link href="/faq" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/news" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    News
                  </Link>
                </li>
                <li>
                  <Link href="/events" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Events
                  </Link>
                </li>
                <li>
                  <Link href="/gallery" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Gallery
                  </Link>
                </li>
                <li>
                  <Link href="/careers" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="/alumni-success" className="text-white/80 hover:text-school-yellow-300 transition-colors duration-300 flex items-center">
                    <span className="w-1.5 h-1.5 bg-school-yellow-400 rounded-full mr-3"></span>
                    Alumni Success
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-lg sm:text-xl font-bold mb-5 sm:mb-6 text-white">Get In Touch</h3>
              
              <div className="space-y-4">
                <div className="glass-effect rounded-xl p-4 hover:bg-white/10 transition-all duration-300">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="h-4 w-4 text-royal-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm sm:text-base">Visit Us</p>
                      <p className="text-white/80 text-xs sm:text-sm leading-relaxed">
                        Grace Garden City, Alagbaka<br />
                        Akure, Ondo State, Nigeria
                      </p>
                      <p className="text-white/70 text-[11px] sm:text-xs mt-2">Interactive Map Coming Soon</p>
                      <p className="text-white/70 text-[11px] sm:text-xs">Use GPS coordinates: 7.2571° N, 5.2058° E</p>
                      <a
                        href="https://www.google.com/maps/search/?api=1&query=7.2571,5.2058"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block mt-2 text-school-yellow-300 hover:text-school-yellow-200 text-[11px] sm:text-xs font-medium transition-colors"
                      >
                        Search "Fourier International School, Akure" on Google Maps →
                      </a>
                    </div>
                  </div>
                </div>
                
                <div className="glass-effect rounded-xl p-4 hover:bg-white/10 transition-all duration-300">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="h-4 w-4 text-royal-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm sm:text-base">Call Us</p>
                      <a href="tel:+2349035090858" className="text-white/80 hover:text-school-yellow-300 transition-colors text-xs sm:text-sm">
                        +2349035090858
                      </a>
                    </div>
                  </div>
                </div>
                
                <div className="glass-effect rounded-xl p-4 hover:bg-white/10 transition-all duration-300">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                      <svg className="h-4 w-4 text-royal-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-white font-medium text-sm sm:text-base">Email Us</p>
                      <a href="mailto:admin@fourierschool.com" className="text-white/80 hover:text-school-yellow-300 transition-colors text-xs sm:text-sm break-all">
                        admin@fourierschool.com
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="mt-6 sm:mt-8 glass-effect rounded-xl p-4">
                <h4 className="text-base sm:text-lg font-semibold mb-3 text-white flex items-center">
                  <span className="w-6 h-6 bg-school-yellow-400 rounded-lg flex items-center justify-center mr-2">
                    <svg className="h-3 w-3 text-royal-purple-600" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </span>
                  Office Hours
                </h4>
                <div className="text-white/80 text-xs sm:text-sm space-y-1">
                  <p className="flex justify-between">
                    <span>Monday - Friday:</span>
                    <span>8:00 AM - 4:00 PM</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Saturday:</span>
                    <span>9:00 AM - 1:00 PM</span>
                  </p>
                  <p className="flex justify-between">
                    <span>Sunday:</span>
                    <span className="text-gray-400">Closed</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-white/20 py-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3 sm:gap-4">
            <p className="text-white/80 text-xs sm:text-sm flex items-center">
              <span className="w-2 h-2 bg-school-yellow-400 rounded-full mr-3"></span>
              © {currentYear} Fourier International School. All rights reserved.
            </p>
            
            <div className="flex flex-wrap gap-4 sm:gap-6">
              <Link href="/privacy" className="text-white/70 hover:text-school-yellow-300 text-xs sm:text-sm transition-colors duration-300 hover:underline">
                Privacy Policy
              </Link>
              <Link href="/terms" className="text-white/70 hover:text-school-yellow-300 text-xs sm:text-sm transition-colors duration-300 hover:underline">
                Terms of Service
              </Link>
              <Link href="/sitemap.xml" className="text-white/70 hover:text-school-yellow-300 text-xs sm:text-sm transition-colors duration-300 hover:underline">
                Sitemap
              </Link>
              <Link href="/accessibility" className="text-white/70 hover:text-school-yellow-300 text-xs sm:text-sm transition-colors duration-300 hover:underline">
                Accessibility
              </Link>
            </div>
          </div>
          
          <div className="mt-8" />
        </div>
      </div>
    </footer>
  );
}