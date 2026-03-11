import ParentLayout from '@/components/parent/ParentLayout';
import AnnouncementsBoard from '@/components/sections/AnnouncementsBoard';

export default function ParentAnnouncementsPage() {
  return (
    <ParentLayout>
      <AnnouncementsBoard role="parent" />
    </ParentLayout>
  );
}
