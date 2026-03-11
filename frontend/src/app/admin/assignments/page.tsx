import AdminLayout from '@/components/admin/AdminLayout';
import AssignmentsBoard from '@/components/sections/AssignmentsBoard';

export default function AdminAssignmentsPage() {
  return (
    <AdminLayout>
      <AssignmentsBoard role="admin" />
    </AdminLayout>
  );
}
