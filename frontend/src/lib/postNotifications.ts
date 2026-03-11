export type NotificationRole = 'admin' | 'teacher' | 'student' | 'parent';

export interface AssignmentNotificationItem {
  id: string;
  title: string;
  createdAt: string;
  dueDate?: string | null;
}

export interface AnnouncementNotificationItem {
  id: string;
  title: string;
  createdAt: string;
}

export interface PostNotificationSummary {
  assignments: AssignmentNotificationItem[];
  announcements: AnnouncementNotificationItem[];
  unreadAssignments: number;
  unreadAnnouncements: number;
  unreadTotal: number;
}

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

function tokenKeyForRole(role: NotificationRole): string {
  const map: Record<NotificationRole, string> = {
    admin: 'adminToken',
    teacher: 'teacherToken',
    student: 'studentToken',
    parent: 'parentToken'
  };

  return map[role];
}

function getRoleToken(role: NotificationRole): string {
  if (typeof window === 'undefined') return '';
  return localStorage.getItem(tokenKeyForRole(role)) || localStorage.getItem('authToken') || '';
}

function seenKey(role: NotificationRole): string {
  return `postNotificationsLastSeen:${role}`;
}

function toTimestamp(value: string | null | undefined): number {
  const timestamp = Number(new Date(value || 0));
  return Number.isFinite(timestamp) ? timestamp : 0;
}

function readSeenTimestamp(role: NotificationRole): number {
  if (typeof window === 'undefined') return 0;
  return toTimestamp(localStorage.getItem(seenKey(role)));
}

export function markPostNotificationsSeen(role: NotificationRole): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(seenKey(role), new Date().toISOString());
}

export async function fetchPostNotifications(role: NotificationRole): Promise<PostNotificationSummary> {
  const token = getRoleToken(role);
  if (!token) {
    return {
      assignments: [],
      announcements: [],
      unreadAssignments: 0,
      unreadAnnouncements: 0,
      unreadTotal: 0
    };
  }

  const [assignmentsRes, announcementsRes] = await Promise.all([
    fetch(`${API_BASE}/api/assignments`, { headers: { Authorization: `Bearer ${token}` } }),
    fetch(`${API_BASE}/api/announcements`, { headers: { Authorization: `Bearer ${token}` } })
  ]);

  const [assignmentsJson, announcementsJson] = await Promise.all([
    assignmentsRes.json().catch(() => null),
    announcementsRes.json().catch(() => null)
  ]);

  const assignments = Array.isArray(assignmentsJson?.data) ? assignmentsJson.data : [];
  const announcements = Array.isArray(announcementsJson?.data) ? announcementsJson.data : [];

  const seenAt = readSeenTimestamp(role);

  const unreadAssignments = assignments.filter((item: AssignmentNotificationItem) => toTimestamp(item.createdAt) > seenAt).length;
  const unreadAnnouncements = announcements.filter((item: AnnouncementNotificationItem) => toTimestamp(item.createdAt) > seenAt).length;

  return {
    assignments,
    announcements,
    unreadAssignments,
    unreadAnnouncements,
    unreadTotal: unreadAssignments + unreadAnnouncements
  };
}
