'use client';

import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { apiClient } from '@/lib/api';
import { clearAllRoleSessions, clearRoleSession, getValidatedRoleSession } from '@/lib/roleAuth';
import { fetchPostNotifications } from '@/lib/postNotifications';
import PortalAutoSync from '@/components/system/PortalAutoSync';

interface AdminUser {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [user, setUser] = useState<AdminUser | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [pendingTeacherRequestCount, setPendingTeacherRequestCount] = useState(0);
  const [postNotificationCount, setPostNotificationCount] = useState(0);
  const [assignmentPendingCount, setAssignmentPendingCount] = useState(0);

  useEffect(() => {
    setMobileNavOpen(false);
  }, [pathname]);

  useEffect(() => {
    const session = getValidatedRoleSession('admin');

    if (!session) {
      clearRoleSession('admin');
      router.push('/admin/login');
      return;
    }

    setUser(session.user as AdminUser);

    const fetchPendingTeacherRequests = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/account-requests`, {
          headers: { Authorization: `Bearer ${session.token}` }
        });

        if (!response.ok) {
          return;
        }

        const result = await response.json();
        const requests = Array.isArray(result.data) ? result.data : [];
        const pending = requests.filter((request: any) => request.status === 'PENDING').length;
        setPendingTeacherRequestCount(pending);
      } catch {
        setPendingTeacherRequestCount(0);
      }
    };

    const fetchPostNotificationCount = async () => {
      try {
        const summary = await fetchPostNotifications('admin');
        setPostNotificationCount(summary.unreadTotal);
      } catch {
        setPostNotificationCount(0);
      }
    };

    const fetchAssignmentSummary = async () => {
      try {
        const response = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}/api/assignments`, {
          headers: { Authorization: `Bearer ${session.token}` }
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

    fetchPendingTeacherRequests();
    fetchPostNotificationCount();
    fetchAssignmentSummary();

    const intervalId = window.setInterval(() => {
      fetchPendingTeacherRequests();
      fetchPostNotificationCount();
      fetchAssignmentSummary();
    }, 30000);
    return () => window.clearInterval(intervalId);
  }, [router]);

  const handleLogout = () => {
    apiClient.clearToken();
    clearAllRoleSessions();
    clearRoleSession('admin');
    setUser(null);
    router.replace('/admin/login');
    if (typeof window !== 'undefined') {
      window.location.href = '/admin/login';
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-purple-800">Loading...</div>
      </div>
    );
  }

  const menuItems = [
    { icon: '📊', label: 'Dashboard', href: '/admin/dashboard' },
    { icon: '📝', label: 'Applications', href: '/admin/applications' },
    { icon: '👥', label: 'Students', href: '/admin/students' },
    { icon: '👨‍🏫', label: 'Teachers', href: '/admin/teachers' },
    { icon: '📥', label: 'Account Requests', href: '/admin/account-requests', badgeCount: pendingTeacherRequestCount, badgeLabel: 'pending requests' },
    { icon: '👨‍👩‍👧', label: 'Parent Links', href: '/admin/parent-links' },
    { icon: '📚', label: 'Classes', href: '/admin/classes' },
    { icon: '📘', label: 'Assignments', href: '/admin/assignments', badgeCount: assignmentPendingCount, badgeLabel: 'pending review' },
    { icon: '📣', label: 'Announcements', href: '/admin/announcements' },
    { icon: '📰', label: 'Website Content', href: '/admin/content' },
    { icon: '📅', label: 'Attendance', href: '/admin/attendance' },
    { icon: '📈', label: 'Grades', href: '/admin/grades' },
    { icon: '📄', label: 'Report Cards', href: '/admin/report-cards' },
    { icon: '💰', label: 'Fees', href: '/admin/fees' },
    { icon: '🧾', label: 'Invoices', href: '/admin/invoices' },
    { icon: '💳', label: 'Payments', href: '/admin/payments' },
    { icon: '📊', label: 'Statements', href: '/admin/student-statement' },
    { icon: '📧', label: 'Messages', href: '/admin/messages' },
    { icon: '📋', label: 'Audit Log', href: '/admin/audit-log' },
    { icon: '🔔', label: 'Notifications', href: '/admin/notifications', badgeCount: postNotificationCount, badgeLabel: 'unread posts' },
    { icon: '🔒', label: 'Security', href: '/admin/security' },
    { icon: '⚙️', label: 'Settings', href: '/admin/settings' },
  ];

  return (
    <div className="admin-shell min-h-screen bg-gray-50 flex relative">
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
        } fixed inset-y-0 left-0 z-40 w-64 lg:static lg:translate-x-0 bg-purple-900 text-white transition-all duration-300 flex flex-col`}
      >
        {/* Logo */}
        <div className="p-4 border-b border-purple-800">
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
                <p className="text-xs text-purple-300">Admin Portal</p>
              </div>
            )}
          </div>
        </div>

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
                        ? 'bg-purple-800 text-white'
                        : 'text-purple-200 hover:bg-purple-800 hover:text-white'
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
            Badges: Account Requests = pending requests, Assignments = pending review, Notifications = unread posts.
          </div>
        )}

        {/* User Profile */}
        <div className="p-4 border-t border-purple-800">
          {sidebarOpen ? (
            <div className="flex items-center gap-3 mb-3">
              <div className="w-10 h-10 bg-purple-700 rounded-full flex items-center justify-center">
                <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-purple-300 truncate">{user.role}</p>
              </div>
            </div>
          ) : (
            <div className="w-10 h-10 bg-purple-700 rounded-full flex items-center justify-center mx-auto mb-3">
              <span className="text-lg">{user.firstName[0]}{user.lastName[0]}</span>
            </div>
          )}
          <button
            onClick={handleLogout}
            className="w-full bg-purple-800 hover:bg-purple-700 text-white py-2 rounded-lg text-sm transition"
          >
            {sidebarOpen ? 'Logout' : '🚪'}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-4 sm:px-6 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="text-gray-600 hover:text-gray-900 transition lg:hidden"
              aria-label="Open sidebar"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="text-gray-600 hover:text-gray-900 transition hidden lg:block"
              aria-label="Toggle sidebar width"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div className="flex items-center gap-4">
              <div className="text-right min-w-0">
                <p className="text-sm font-medium text-gray-700">{user.firstName} {user.lastName}</p>
                <p className="text-xs text-gray-500 truncate hidden sm:block">{user.email}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="admin-content flex-1 p-4 sm:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
