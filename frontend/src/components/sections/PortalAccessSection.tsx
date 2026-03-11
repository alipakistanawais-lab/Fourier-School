'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { clearAllRoleSessions, getActiveRoleSession, type RoleSession } from '@/lib/roleAuth';

const portalCards = [
  {
    title: 'Enter as Admin',
    description: 'Admin: Manage system settings and users',
    href: '/admin/login',
    icon: '🛡️',
  },
  {
    title: 'Enter as Teacher',
    description: 'Teacher: Access classes and grades',
    href: '/teacher/login',
    icon: '👨‍🏫',
  },
  {
    title: 'Enter as Student',
    description: 'Student: View attendance and reports',
    href: '/student/login',
    icon: '🎓',
  },
  {
    title: 'Enter as Parent',
    description: "Parent: Monitor your child's progress",
    href: '/parent/login',
    icon: '👨‍👩‍👧',
  },
];

export default function PortalAccessSection() {
  const router = useRouter();
  const [activeSession, setActiveSession] = useState<RoleSession | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    setActiveSession(getActiveRoleSession());
  }, []);

  const handleDashboardClick = () => {
    if (!activeSession) {
      return;
    }

    setMenuOpen(false);
    router.push(activeSession.dashboardPath);
  };

  const handleLogoutClick = () => {
    if (!activeSession) {
      return;
    }

    const loginPath = activeSession.loginPath;
    clearAllRoleSessions();
    setActiveSession(null);
    setMenuOpen(false);
    router.push(loginPath);
  };

  return (
    <section id="portal-access" className="section-padding bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 relative">
      <div className="container relative z-10">
        <div className="text-center mb-12">
          <h2 className="heading-secondary text-gray-800 mb-4">
            Portal <span className="text-gradient">Access</span>
          </h2>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Select your role below and continue with one click.
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-8">
          <Link href="/admin/login" className="text-center rounded-xl bg-royal-purple-700 text-school-yellow-300 font-semibold py-3 px-4 hover:bg-school-yellow-400 hover:text-royal-purple-900 transition-colors duration-300">
            Admin Login
          </Link>
          <Link href="/teacher/login" className="text-center rounded-xl bg-royal-purple-700 text-school-yellow-300 font-semibold py-3 px-4 hover:bg-school-yellow-400 hover:text-royal-purple-900 transition-colors duration-300">
            Teacher Login
          </Link>
          <Link href="/student/login" className="text-center rounded-xl bg-royal-purple-700 text-school-yellow-300 font-semibold py-3 px-4 hover:bg-school-yellow-400 hover:text-royal-purple-900 transition-colors duration-300">
            Student Login
          </Link>
          <Link href="/parent/login" className="text-center rounded-xl bg-royal-purple-700 text-school-yellow-300 font-semibold py-3 px-4 hover:bg-school-yellow-400 hover:text-royal-purple-900 transition-colors duration-300">
            Parent Login
          </Link>
        </div>

        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {portalCards.map((card) => (
            <Link
              key={card.href}
              href={card.href}
              className="group bg-white border border-royal-purple-100 rounded-2xl p-6 shadow-lg hover:-translate-y-1 hover:shadow-2xl transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-royal-purple-600 text-school-yellow-300 flex items-center justify-center text-2xl mb-4 group-hover:bg-school-yellow-400 group-hover:text-royal-purple-900 transition-colors duration-300">
                {card.icon}
              </div>
              <h3 className="text-xl font-bold text-royal-purple-800 mb-2">{card.title}</h3>
              <p className="text-gray-600 text-sm leading-relaxed">{card.description}</p>
              <div className="mt-5 inline-flex items-center font-semibold text-royal-purple-700 group-hover:text-school-yellow-600 transition-colors">
                Open Portal →
              </div>
            </Link>
          ))}
        </div>

        {activeSession && (
          <div className="mt-8 max-w-md mx-auto relative">
            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="w-full rounded-xl bg-royal-purple-700 text-school-yellow-300 px-4 py-3 font-semibold hover:bg-royal-purple-800 transition"
            >
              Signed in as {activeSession.label} ▾
            </button>

            {menuOpen && (
              <div className="absolute mt-2 w-full bg-white border border-royal-purple-100 rounded-xl shadow-xl overflow-hidden">
                <button
                  type="button"
                  onClick={handleDashboardClick}
                  className="w-full text-left px-4 py-3 text-royal-purple-700 hover:bg-school-yellow-50 transition"
                >
                  Dashboard
                </button>
                <button
                  type="button"
                  onClick={handleLogoutClick}
                  className="w-full text-left px-4 py-3 text-rose-600 hover:bg-rose-50 transition"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
