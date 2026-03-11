import AdminLayout from '@/components/admin/AdminLayout';
import AnnouncementsBoard from '@/components/sections/AnnouncementsBoard';

export default function AdminAnnouncementsPage() {
  return (
    <AdminLayout>
      <AnnouncementsBoard role="admin" />
    </AdminLayout>
  );
}
