import StudentLayout from '@/components/student/StudentLayout';
import AnnouncementsBoard from '@/components/sections/AnnouncementsBoard';

export default function StudentAnnouncementsPage() {
  return (
    <StudentLayout>
      <AnnouncementsBoard role="student" />
    </StudentLayout>
  );
}
