const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

export interface StudentRecord {
  id: string;
  studentId?: string;
  studentNumber: string;
  firstName: string;
  lastName: string;
  currentGrade: string;
  classRoom?: string;
  section?: string;
  classes?: Array<{ id: string; name?: string; grade?: string; section?: string }>;
}

function normalizeStudentRecord(input: any): StudentRecord | null {
  if (!input || typeof input !== 'object') {
    return null;
  }

  const resolvedId = String(
    input.id ||
    input.studentId ||
    input.student_id ||
    ''
  ).trim();

  if (!resolvedId) {
    return null;
  }

  return {
    ...input,
    id: resolvedId,
    studentId: input.studentId || resolvedId,
    classes: Array.isArray(input.classes) ? input.classes : []
  } as StudentRecord;
}

export function getStudentToken(): string {
  const studentToken = localStorage.getItem('studentToken');
  if (studentToken) {
    return studentToken;
  }

  const authToken = localStorage.getItem('authToken');
  if (authToken) {
    localStorage.setItem('studentToken', authToken);
    return authToken;
  }

  return '';
}

export function getStudentAuthHeaders(): HeadersInit {
  const token = getStudentToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchStudentRecord(): Promise<StudentRecord | null> {
  const headers = getStudentAuthHeaders();
  if (!('Authorization' in (headers as Record<string, string>))) {
    return getStoredStudentRecord();
  }

  const response = await fetch(`${API_BASE}/api/students/me`, { headers });
  let student: StudentRecord | null = null;

  if (response.ok) {
    const result = await response.json();
    student = normalizeStudentRecord(result?.data);
  } else {
    const profileResponse = await fetch(`${API_BASE}/api/profile`, { headers });
    if (profileResponse.ok) {
      const profileResult = await profileResponse.json();
      student = normalizeStudentRecord(profileResult?.data?.student);
      const profileUser = profileResult?.data?.user;
      if (profileUser) {
        localStorage.setItem('studentUser', JSON.stringify(profileUser));
      }
    }
  }

  if (student) {
    localStorage.setItem('studentRecord', JSON.stringify(student));
    return student;
  }

  return getStoredStudentRecord();
}

export function getStoredStudentRecord(): StudentRecord | null {
  try {
    const raw = localStorage.getItem('studentRecord');
    if (!raw) return null;
    return normalizeStudentRecord(JSON.parse(raw));
  } catch {
    return null;
  }
}

export async function fetchJson(url: string, options: RequestInit = {}) {
  const response = await fetch(url, {
    ...options,
    headers: {
      ...(options.headers || {}),
      ...getStudentAuthHeaders()
    }
  });

  const result = await response.json().catch(() => null);
  return { response, result };
}
