import StudentLayout from '@/components/student/StudentLayout';
import PostNotificationsPanel from '@/components/sections/PostNotificationsPanel';

export default function StudentNotificationsPage() {
  return (
    <StudentLayout>
      <PostNotificationsPanel role="student" />
    </StudentLayout>
  );
}
