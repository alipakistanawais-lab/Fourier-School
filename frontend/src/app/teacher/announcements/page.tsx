import TeacherLayout from '@/components/teacher/TeacherLayout';
import AnnouncementsBoard from '@/components/sections/AnnouncementsBoard';

export default function TeacherAnnouncementsPage() {
  return (
    <TeacherLayout>
      <AnnouncementsBoard role="teacher" canCreate />
    </TeacherLayout>
  );
}
