import AdminLayout from '@/components/admin/AdminLayout';
import PostNotificationsPanel from '@/components/sections/PostNotificationsPanel';

export default function AdminNotificationsPage() {
  return (
    <AdminLayout>
      <PostNotificationsPanel role="admin" />
    </AdminLayout>
  );
}
