'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { clearRoleSession, getValidatedRoleSession } from '@/lib/roleAuth';
import { fetchPostNotifications } from '@/lib/postNotifications';
import PortalAutoSync from '@/components/system/PortalAutoSync';

interface ParentUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export default function ParentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<ParentUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [postNotificationCount, setPostNotificationCount] = useState(0);
  const [assignmentPendingCount, setAssignmentPendingCount] = useState(0);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const session = getValidatedRoleSession('parent');

    if (!session) {
      clearRoleSession('parent');
      router.push('/parent/login');
      return;
    }

    setUser(session.user as ParentUser);

    const fetchPostNotificationCount = async () => {
      try {
        const summary = await fetchPostNotifications('parent');
        setPostNotificationCount(summary.unreadTotal);
      } catch {
        setPostNotificationCount(0);
      }
    };

    const fetchAssignmentSummary = async () => {
      try {
        const token = localStorage.getItem('parentToken') || localStorage.getItem('authToken');
        if (!token) {
          setAssignmentPendingCount(0);
          return;
        }

        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!response.ok) {
          setAssignmentPendingCount(0);
          return;
        }

        const result = await response.json().catch(() => null);
        if (!result?.success || !Array.isArray(result.data)) {
          setAssignmentPendingCount(0);
          return;
        }

        const assignments = result.data;
        const submissions = assignments.flatMap((assignment: any) => Array.isArray(assignment.submissions) ? assignment.submissions : []);
        const reviewed = submissions.filter((submission: any) => {
          const status = String(submission?.status || '').toUpperCase();
          return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
        }).length;

        setAssignmentPendingCount(Math.max(submissions.length - reviewed, 0));
      } catch {
        setAssignmentPendingCount(0);
      }
    };

    fetchPostNotificationCount();
    fetchAssignmentSummary();
    const intervalId = window.setInterval(() => {
      fetchPostNotificationCount();
      fetchAssignmentSummary();
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [router]);

  const handleLogout = () => {
    clearRoleSession('parent');
    router.push('/parent/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-purple-800">Loading...</div>
      </div>
    );
  }

  const menuItems = [
    { icon: '🏠', label: 'Dashboard', href: '/parent/dashboard' },
    { icon: '👶', label: 'My Children', href: '/parent/children' },
    { icon: '📚', label: 'Academic Reports', href: '/parent/academics' },
    { icon: '🗓️', label: 'Calendar', href: '/parent/academic-calendar' },
    { icon: '⏰', label: 'Timetable', href: '/parent/timetable' },
    { icon: '📘', label: 'Assignments', href: '/parent/assignments', badgeCount: assignmentPendingCount, badgeLabel: 'pending review' },
    { icon: '📣', label: 'Announcements', href: '/parent/announcements' },
    { icon: '📅', label: 'Attendance', href: '/parent/attendance' },
    { icon: '💰', label: 'Fees & Payments', href: '/parent/payments' },
    { icon: '📧', label: 'Messages', href: '/parent/messages' },
    { icon: '🔔', label: 'Notifications', href: '/parent/notifications', badgeCount: postNotificationCount, badgeLabel: 'unread posts' },
    { icon: '🔒', label: 'Security', href: '/parent/security' },
    { icon: '👤', label: 'Profile', href: '/parent/profile' },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex relative">
      <PortalAutoSync />
      {mobileNavOpen && (
        <button
          type="button"
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
          aria-label="Close sidebar"
        />
      )}

      <aside
        className={`${
          sidebarOpen ? 'lg:w-64' : 'lg:w-20'
        } ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-40 w-64 lg:static lg:translate-x-0 bg-gradient-to-b from-indigo-900 to-purple-900 text-white transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-indigo-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center flex-shrink-0 ring-1 ring-white/25 overflow-hidden">
              <Image
                src="/images/logo1.jpg"
                alt="Fourier School Logo"
                width={32}
                height={32}
                className="object-contain"
                priority
              />
            </div>
            {sidebarOpen && (
              <div>
                <h1 className="font-bold text-sm">Fourier School</h1>
                <p className="text-xs text-indigo-300">Parent Portal</p>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3 hover:bg-indigo-800 transition text-center hidden lg:block"
        >
          <span className="text-xl">{sidebarOpen ? '◀' : '▶'}</span>
        </button>

        <nav className="flex-1 py-6 overflow-y-auto">
          <ul className="space-y-1 px-3">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className={`flex items-center gap-3 px-3 py-3 rounded-lg transition ${
                      isActive
                        ? 'bg-indigo-800 text-white shadow-lg'
                        : 'text-indigo-200 hover:bg-indigo-800 hover:text-white'
                    }`}
                    title={`${item.label}${(item as any).badgeCount > 0 ? `: ${(item as any).badgeCount} ${(item as any).badgeLabel || 'items'}` : ''}`}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    {sidebarOpen && <span className="font-medium">{item.label}</span>}
                    {(item as any).badgeCount > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                        {(item as any).badgeCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {sidebarOpen && (
          <div className="px-4 pb-3 text-[11px] leading-4 text-indigo-200/90">
            Badges: Assignments = pending review, Notifications = unread posts.
          </div>
        )}

        <div className="p-4 border-t border-indigo-800">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-indigo-700 rounded-full flex items-center justify-center">
                <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-indigo-300 truncate">Parent</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-indigo-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition text-sm font-medium"
          >
            {sidebarOpen ? 'Logout' : '🚪'}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="bg-white shadow-sm">
          <div className="px-4 sm:px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 min-w-0">
                <button
                  type="button"
                  className="text-gray-600 hover:text-gray-900 lg:hidden"
                  onClick={() => setMobileNavOpen(true)}
                  aria-label="Open sidebar"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                  </svg>
                </button>
                <h2 className="text-xl sm:text-2xl font-bold text-gray-800 truncate">
                  Welcome, {user.firstName}!
                </h2>
              </div>
              <div className="text-sm text-gray-600 hidden sm:block">
                {new Date().toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 overflow-auto">{children}</main>

        <footer className="bg-white border-t border-gray-200 py-4 px-4 sm:px-6">
          <div className="text-center text-sm text-gray-600">
            © 2026 Fourier International School. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
}
