import { Suspense } from 'react';
import RoleResetPasswordForm from '@/components/forms/RoleResetPasswordForm';

export default function AdminResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-600 flex items-center justify-center px-4 py-8">
      <Suspense fallback={<div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center text-gray-600">Loading...</div>}>
        <RoleResetPasswordForm
          loginHref="/admin/login"
          title="Set New Admin Password"
          description="Paste your reset token and choose a new password."
          focusRingClass="focus:ring-2 focus:ring-purple-600"
          buttonClass="bg-purple-700"
          buttonHoverClass="hover:bg-purple-800"
          linkClass="text-purple-700 hover:text-purple-800"
        />
      </Suspense>
    </div>
  );
}
