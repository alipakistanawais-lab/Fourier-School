'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { getStudentToken } from '@/lib/studentPortal';
import { clearRoleSession, getValidatedRoleSession } from '@/lib/roleAuth';
import { fetchPostNotifications } from '@/lib/postNotifications';
import PortalAutoSync from '@/components/system/PortalAutoSync';

interface StudentUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  studentId?: string;
}

export default function StudentLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<StudentUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pendingParentRequestCount, setPendingParentRequestCount] = useState(0);
  const [postNotificationCount, setPostNotificationCount] = useState(0);
  const [assignmentPendingCount, setAssignmentPendingCount] = useState(0);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const session = getValidatedRoleSession('student');
    const token = getStudentToken();

    if (!token || !session) {
      clearRoleSession('student');
      localStorage.removeItem('studentRecord');
      localStorage.removeItem('studentPendingParentRequestCount');
      router.push('/student/login');
      return;
    }

    setUser(session.user as StudentUser);

    const storedPendingCount = Number(localStorage.getItem('studentPendingParentRequestCount') || '0');
    setPendingParentRequestCount(Number.isFinite(storedPendingCount) ? storedPendingCount : 0);

    const fetchPendingParentRequests = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/student/link-requests`, {
          headers: { Authorization: `Bearer ${token}` }
        });

        if (!response.ok) {
          setPendingParentRequestCount(0);
          return;
        }

        const result = await response.json();
        const requests = Array.isArray(result?.data) ? result.data : [];
        const pendingCount = requests.filter((request: any) => request.status === 'PENDING').length;
        setPendingParentRequestCount(pendingCount);
        localStorage.setItem('studentPendingParentRequestCount', String(pendingCount));
      } catch {
        setPendingParentRequestCount(0);
        localStorage.removeItem('studentPendingParentRequestCount');
      }
    };

    const fetchPostNotificationCount = async () => {
      try {
        const summary = await fetchPostNotifications('student');
        setPostNotificationCount(summary.unreadTotal);
      } catch {
        setPostNotificationCount(0);
      }
    };

    const fetchAssignmentSummary = async () => {
      try {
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
        const pendingCount = assignments.filter((assignment: any) => !Array.isArray(assignment.submissions) || assignment.submissions.length === 0).length;
        setAssignmentPendingCount(pendingCount);
      } catch {
        setAssignmentPendingCount(0);
      }
    };

    fetchPendingParentRequests();
    fetchPostNotificationCount();
    fetchAssignmentSummary();
    const intervalId = window.setInterval(() => {
      fetchPendingParentRequests();
      fetchPostNotificationCount();
      fetchAssignmentSummary();
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [router]);

  const handleLogout = () => {
    clearRoleSession('student');
    localStorage.removeItem('studentRecord');
    localStorage.removeItem('studentPendingParentRequestCount');
    router.push('/student/login');
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-purple-800">Loading...</div>
      </div>
    );
  }

  const menuItems = [
    { icon: '🏠', label: 'Dashboard', href: '/student/dashboard' },
    { icon: '🔗', label: 'Parent Requests', href: '/student/parent-link-requests', badgeCount: pendingParentRequestCount, badgeLabel: 'pending requests' },
    { icon: '📚', label: 'My Grades', href: '/student/grades' },
    { icon: '🗓️', label: 'Calendar', href: '/student/academic-calendar' },
    { icon: '⏰', label: 'Timetable', href: '/student/timetable' },
    { icon: '📘', label: 'Assignments', href: '/student/assignments', badgeCount: assignmentPendingCount, badgeLabel: 'pending submission' },
    { icon: '📣', label: 'Announcements', href: '/student/announcements' },
    { icon: '📊', label: 'Report Cards', href: '/student/report-cards' },
    { icon: '📅', label: 'Attendance', href: '/student/attendance' },
    { icon: '💰', label: 'Fees & Payments', href: '/student/fees' },
    { icon: '📄', label: 'Documents', href: '/student/documents' },
    { icon: '🔔', label: 'Notifications', href: '/student/notifications', badgeCount: postNotificationCount, badgeLabel: 'unread posts' },
    { icon: '🔒', label: 'Security', href: '/student/security' },
    { icon: '👤', label: 'Profile', href: '/student/profile' },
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

      {/* Sidebar */}
      <aside
        className={`${
          sidebarOpen ? 'lg:w-64' : 'lg:w-20'
        } ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        } fixed inset-y-0 left-0 z-40 w-64 lg:static lg:translate-x-0 bg-gradient-to-b from-purple-900 to-purple-800 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-purple-700">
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
                <p className="text-xs text-purple-300">Student Portal</p>
              </div>
            )}
          </div>
        </div>

        {/* Toggle Button */}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="p-3 hover:bg-purple-800 transition text-center hidden lg:block"
        >
          <span className="text-xl">{sidebarOpen ? '◀' : '▶'}</span>
        </button>

        {/* Navigation */}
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
                        ? 'bg-purple-700 text-white shadow-lg'
                        : 'text-purple-200 hover:bg-purple-700 hover:text-white'
                    }`}
                    title={`${item.label}${(item.badgeCount || 0) > 0 ? `: ${item.badgeCount} ${(item as any).badgeLabel || 'items'}` : ''}`}
                    onClick={() => setMobileNavOpen(false)}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    {sidebarOpen && <span className="font-medium">{item.label}</span>}
                    {(item.badgeCount || 0) > 0 && (
                      <span className="ml-auto bg-red-500 text-white text-xs font-semibold px-2 py-0.5 rounded-full">
                        {item.badgeCount}
                      </span>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {sidebarOpen && (
          <div className="px-4 pb-3 text-[11px] leading-4 text-purple-200/90">
            Badges: Parent Requests = pending requests, Assignments = pending submission, Notifications = unread posts.
          </div>
        )}

        {/* User Profile */}
        <div className="p-4 border-t border-purple-700">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-700 rounded-full flex items-center justify-center">
                <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-purple-300 truncate">Student</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-purple-700 rounded-full flex items-center justify-center mx-auto mb-3">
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

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        {/* Header */}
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
              <div className="flex items-center gap-4">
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
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-auto">{children}</main>

        {/* Footer */}
        <footer className="bg-white border-t border-gray-200 py-4 px-4 sm:px-6">
          <div className="text-center text-sm text-gray-600">
            © 2026 Fourier International School. All rights reserved.
          </div>
        </footer>
      </div>
    </div>
  );
}
