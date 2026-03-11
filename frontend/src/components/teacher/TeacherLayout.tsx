'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { clearTeacherSession, getTeacherToken, getTeacherUser, persistTeacherSession } from '@/lib/teacherSession';
import { fetchPostNotifications } from '@/lib/postNotifications';
import PortalAutoSync from '@/components/system/PortalAutoSync';

interface TeacherUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export default function TeacherLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<TeacherUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [postNotificationCount, setPostNotificationCount] = useState(0);
  const [assignmentPendingCount, setAssignmentPendingCount] = useState(0);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const bootstrapTeacherSession = async () => {
      const token = getTeacherToken();
      const storedUser = getTeacherUser();

      if (!token) {
        router.push('/teacher/login');
        return;
      }

      if (storedUser?.role === 'TEACHER') {
        setUser(storedUser);
        return;
      }

      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/auth/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const result = await response.json();

        if (!response.ok || !result.success || result.data?.role !== 'TEACHER') {
          clearTeacherSession();
          router.push('/teacher/login');
          return;
        }

        persistTeacherSession({
          accessToken: token,
          user: result.data,
        });
        setUser(result.data);

        try {
          const summary = await fetchPostNotifications('teacher');
          setPostNotificationCount(summary.unreadTotal);
        } catch {
          setPostNotificationCount(0);
        }

        try {
          const assignmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const assignmentsResult = await assignmentsResponse.json().catch(() => null);

          if (assignmentsResponse.ok && assignmentsResult?.success && Array.isArray(assignmentsResult.data)) {
            const assignments = assignmentsResult.data;
            const submissions = assignments.flatMap((assignment: any) => Array.isArray(assignment.submissions) ? assignment.submissions : []);
            const reviewed = submissions.filter((submission: any) => {
              const status = String(submission?.status || '').toUpperCase();
              return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
            }).length;

            setAssignmentPendingCount(Math.max(submissions.length - reviewed, 0));
          }
        } catch {
          setAssignmentPendingCount(0);
        }
      } catch {
        clearTeacherSession();
        router.push('/teacher/login');
      }
    };

    bootstrapTeacherSession();

    const intervalId = window.setInterval(async () => {
      try {
        const summary = await fetchPostNotifications('teacher');
        setPostNotificationCount(summary.unreadTotal);
      } catch {
        setPostNotificationCount(0);
      }

      try {
        const token = getTeacherToken();
        if (!token) {
          setAssignmentPendingCount(0);
          return;
        }

        const assignmentsResponse = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        const assignmentsResult = await assignmentsResponse.json().catch(() => null);

        if (!assignmentsResponse.ok || !assignmentsResult?.success || !Array.isArray(assignmentsResult.data)) {
          setAssignmentPendingCount(0);
          return;
        }

        const assignments = assignmentsResult.data;
        const submissions = assignments.flatMap((assignment: any) => Array.isArray(assignment.submissions) ? assignment.submissions : []);
        const reviewed = submissions.filter((submission: any) => {
          const status = String(submission?.status || '').toUpperCase();
          return status === 'REVIEWED' || status === 'APPROVED' || status === 'REJECTED';
        }).length;

        setAssignmentPendingCount(Math.max(submissions.length - reviewed, 0));
      } catch {
        setAssignmentPendingCount(0);
      }
    }, 30000);

    return () => window.clearInterval(intervalId);
  }, [router]);

  const handleLogout = () => {
    clearTeacherSession();
    router.push('/teacher/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-green-800">Loading...</div>
      </div>
    );
  }

  const menuItems = [
    { icon: '🏠', label: 'Dashboard', href: '/teacher/dashboard' },
    { icon: '📚', label: 'My Classes', href: '/teacher/classes' },
    { icon: '👥', label: 'Students', href: '/teacher/students' },
    { icon: '📅', label: 'Attendance', href: '/teacher/attendance' },
    { icon: '📝', label: 'Grades', href: '/teacher/grades' },
    { icon: '🗓️', label: 'Calendar', href: '/teacher/academic-calendar' },
    { icon: '⏰', label: 'Timetable', href: '/teacher/timetable' },
    { icon: '📘', label: 'Assignments', href: '/teacher/assignments', badgeCount: assignmentPendingCount, badgeLabel: 'pending review' },
    { icon: '📣', label: 'Announcements', href: '/teacher/announcements' },
    { icon: '🔔', label: 'Notifications', href: '/teacher/notifications', badgeCount: postNotificationCount, badgeLabel: 'unread posts' },
    { icon: '🔒', label: 'Security', href: '/teacher/security' },
    { icon: '📊', label: 'Reports', href: '/teacher/reports' },
    { icon: '👤', label: 'Profile', href: '/teacher/profile' },
  ].filter((item, index, items) => items.findIndex((entry) => entry.href === item.href) === index);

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
        } fixed inset-y-0 left-0 z-40 w-64 lg:static lg:translate-x-0 bg-gradient-to-b from-green-900 to-teal-800 text-white transition-all duration-300 flex flex-col`}
      >
        <div className="p-4 border-b border-green-800">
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
                <p className="text-xs text-green-300">Teacher Portal</p>
              </div>
            )}
          </div>
        </div>

        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3 hover:bg-green-800 transition text-center hidden lg:block"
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
                        ? 'bg-green-800 text-white shadow-lg'
                        : 'text-green-200 hover:bg-green-800 hover:text-white'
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
          <div className="px-4 pb-3 text-[11px] leading-4 text-green-200/90">
            Badges: Assignments = pending review, Notifications = unread posts.
          </div>
        )}

        <div className="p-4 border-t border-green-800">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center">
                <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-green-300 truncate">Teacher</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-green-700 rounded-full flex items-center justify-center mx-auto mb-3">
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
