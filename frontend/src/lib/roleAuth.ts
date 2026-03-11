'use client';

export type PortalRole = 'admin' | 'teacher' | 'student' | 'parent';

interface RoleConfig {
  label: string;
  loginPath: string;
  dashboardPath: string;
  tokenKey: string;
  userKey: string;
  allowedRoles: string[];
}

interface StoredUser {
  email?: string;
  firstName?: string;
  lastName?: string;
  role?: string;
}

export interface RoleSession {
  role: PortalRole;
  label: string;
  loginPath: string;
  dashboardPath: string;
  token: string;
  user: StoredUser;
}

const ROLE_CONFIG: Record<PortalRole, RoleConfig> = {
  admin: {
    label: 'Admin',
    loginPath: '/admin/login',
    dashboardPath: '/admin/dashboard',
    tokenKey: 'adminToken',
    userKey: 'adminUser',
    allowedRoles: ['ADMIN', 'SUPER_ADMIN'],
  },
  teacher: {
    label: 'Teacher',
    loginPath: '/teacher/login',
    dashboardPath: '/teacher/dashboard',
    tokenKey: 'teacherToken',
    userKey: 'teacherUser',
    allowedRoles: ['TEACHER'],
  },
  student: {
    label: 'Student',
    loginPath: '/student/login',
    dashboardPath: '/student/dashboard',
    tokenKey: 'studentToken',
    userKey: 'studentUser',
    allowedRoles: ['STUDENT'],
  },
  parent: {
    label: 'Parent',
    loginPath: '/parent/login',
    dashboardPath: '/parent/dashboard',
    tokenKey: 'parentToken',
    userKey: 'parentUser',
    allowedRoles: ['PARENT'],
  },
};

const ROLE_PRIORITY: PortalRole[] = ['admin', 'teacher', 'student', 'parent'];

function parseStoredUser(raw: string | null): StoredUser | null {
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function isAllowedRole(role: PortalRole, userRole?: string): boolean {
  if (!userRole) {
    return false;
  }

  return ROLE_CONFIG[role].allowedRoles.includes(userRole.toUpperCase());
}

export function getRoleConfig(role: PortalRole): RoleConfig {
  return ROLE_CONFIG[role];
}

export function getValidatedRoleSession(role: PortalRole): RoleSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  const config = ROLE_CONFIG[role];
  const token = localStorage.getItem(config.tokenKey);
  const user = parseStoredUser(localStorage.getItem(config.userKey));

  if (!token || !user || !isAllowedRole(role, user.role)) {
    return null;
  }

  return {
    role,
    label: config.label,
    loginPath: config.loginPath,
    dashboardPath: config.dashboardPath,
    token,
    user,
  };
}

export function getActiveRoleSession(): RoleSession | null {
  if (typeof window === 'undefined') {
    return null;
  }

  for (const role of ROLE_PRIORITY) {
    const session = getValidatedRoleSession(role);
    if (session) {
      return session;
    }
  }

  return null;
}

export function clearRoleSession(role: PortalRole): void {
  if (typeof window === 'undefined') {
    return;
  }

  const config = ROLE_CONFIG[role];
  localStorage.removeItem(config.tokenKey);
  localStorage.removeItem(config.userKey);
}

export function clearAllRoleSessions(): void {
  if (typeof window === 'undefined') {
    return;
  }

  (Object.keys(ROLE_CONFIG) as PortalRole[]).forEach((role) => clearRoleSession(role));
  localStorage.removeItem('teacherRefreshToken');
  localStorage.removeItem('authToken');
  localStorage.removeItem('authRefreshToken');
  localStorage.removeItem('studentRecord');
  localStorage.removeItem('studentPendingParentRequestCount');
}
