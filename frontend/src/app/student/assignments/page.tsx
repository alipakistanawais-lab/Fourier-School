import StudentLayout from '@/components/student/StudentLayout';
import AssignmentsBoard from '@/components/sections/AssignmentsBoard';

export default function StudentAssignmentsPage() {
  return (
    <StudentLayout>
      <AssignmentsBoard role="student" />
    </StudentLayout>
  );
}
