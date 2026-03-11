import TeacherLayout from '@/components/teacher/TeacherLayout';
import PostNotificationsPanel from '@/components/sections/PostNotificationsPanel';

export default function TeacherNotificationsPage() {
  return (
    <TeacherLayout>
      <PostNotificationsPanel role="teacher" />
    </TeacherLayout>
  );
}
