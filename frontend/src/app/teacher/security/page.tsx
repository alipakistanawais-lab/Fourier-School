import TeacherLayout from '@/components/teacher/TeacherLayout';
import RoleSecurityPanel from '@/components/sections/RoleSecurityPanel';

export default function TeacherSecurityPage() {
  return (
    <TeacherLayout>
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-lg">
          <h1 className="text-2xl font-bold text-gray-900">Security</h1>
          <p className="text-sm text-gray-600 mt-2">Review account protection settings for your teacher portal.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Password</h2>
            <p className="text-sm text-gray-600">Use strong passwords and rotate them periodically.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-lg">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Session Access</h2>
            <p className="text-sm text-gray-600">Log out from shared devices after grading or attendance updates.</p>
          </div>
        </div>

        <RoleSecurityPanel role="teacher" />
      </div>
    </TeacherLayout>
  );
}
