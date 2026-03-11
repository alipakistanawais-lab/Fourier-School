export interface TeacherSessionUser {
  id?: string;
  email: string;
  firstName: string;
  lastName: string;
  role: string;
}

export interface TeacherSessionPayload {
  accessToken: string;
  refreshToken?: string;
  user: TeacherSessionUser;
}

export function getTeacherToken(): string | null {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem('teacherToken') || localStorage.getItem('authToken');
}

export function getTeacherUser(): TeacherSessionUser | null {
  if (typeof window === 'undefined') return null;
  const raw = localStorage.getItem('teacherUser');
  if (!raw) return null;

  try {
    return JSON.parse(raw) as TeacherSessionUser;
  } catch {
    localStorage.removeItem('teacherUser');
    return null;
  }
}

export function persistTeacherSession(payload: TeacherSessionPayload): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('teacherToken', payload.accessToken);
  localStorage.setItem('authToken', payload.accessToken);
  if (payload.refreshToken) {
    localStorage.setItem('teacherRefreshToken', payload.refreshToken);
    localStorage.setItem('authRefreshToken', payload.refreshToken);
  }
  localStorage.setItem('teacherUser', JSON.stringify(payload.user));
}

export function clearTeacherSession(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('teacherToken');
  localStorage.removeItem('teacherRefreshToken');
  localStorage.removeItem('teacherUser');
  localStorage.removeItem('authToken');
  localStorage.removeItem('authRefreshToken');
}
