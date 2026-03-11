import AdminLayout from '@/components/admin/AdminLayout';
import RoleSecurityPanel from '@/components/sections/RoleSecurityPanel';

export default function AdminSecurityPage() {
  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
          <h1 className="text-2xl font-bold text-gray-900">Security Center</h1>
          <p className="text-sm text-gray-600 mt-2">Manage administrative account security controls.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Password Policy</h2>
            <p className="text-sm text-gray-600">Maintain strong credentials for all privileged accounts.</p>
          </div>
          <div className="bg-white rounded-xl p-6 shadow-md border border-gray-100">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">Session Management</h2>
            <p className="text-sm text-gray-600">Rotate access and review session activity regularly.</p>
          </div>
        </div>

        <RoleSecurityPanel role="admin" />
      </div>
    </AdminLayout>
  );
}
