import ParentLayout from '@/components/parent/ParentLayout';
import RoleSecurityPanel from '@/components/sections/RoleSecurityPanel';

export default function ParentSecurityPage() {
  return (
    <ParentLayout>
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900">Security</h1>
          <p className="text-sm text-gray-600 mt-2">Review settings that keep your family account safe.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Password Protection</h2>
            <p className="text-sm text-gray-600">Choose strong passwords and avoid sharing account access.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Device Safety</h2>
            <p className="text-sm text-gray-600">Always log out on shared devices after checking your child updates.</p>
          </div>
        </div>

        <RoleSecurityPanel role="parent" />
      </div>
    </ParentLayout>
  );
}
