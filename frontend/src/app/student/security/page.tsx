import StudentLayout from '@/components/student/StudentLayout';
import RoleSecurityPanel from '@/components/sections/RoleSecurityPanel';

export default function StudentSecurityPage() {
  return (
    <StudentLayout>
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900">Security</h1>
          <p className="text-sm text-gray-600 mt-2">Manage account security and privacy preferences.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Password Health</h2>
            <p className="text-sm text-gray-600">Keep your account protected by using a unique password.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Sign-in Activity</h2>
            <p className="text-sm text-gray-600">Review and secure your active sessions regularly.</p>
          </div>
        </div>

        <RoleSecurityPanel role="student" />
      </div>
    </StudentLayout>
  );
}
