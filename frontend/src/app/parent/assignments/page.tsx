import ParentLayout from '@/components/parent/ParentLayout';
import AssignmentsBoard from '@/components/sections/AssignmentsBoard';

export default function ParentAssignmentsPage() {
  return (
    <ParentLayout>
      <AssignmentsBoard role="parent" />
    </ParentLayout>
  );
}
