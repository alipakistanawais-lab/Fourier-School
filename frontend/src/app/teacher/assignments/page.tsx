import TeacherLayout from '@/components/teacher/TeacherLayout';
import AssignmentsBoard from '@/components/sections/AssignmentsBoard';

export default function TeacherAssignmentsPage() {
  return (
    <TeacherLayout>
      <AssignmentsBoard role="teacher" canCreate />
    </TeacherLayout>
  );
}
