import ParentLayout from '@/components/parent/ParentLayout';
import PostNotificationsPanel from '@/components/sections/PostNotificationsPanel';

export default function ParentNotificationsPage() {
  return (
    <ParentLayout>
      <PostNotificationsPanel role="parent" />
    </ParentLayout>
  );
}
