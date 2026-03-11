import { Suspense } from 'react';
import RoleResetPasswordForm from '@/components/forms/RoleResetPasswordForm';

export default function ParentResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center px-4 py-8">
      <Suspense fallback={<div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center text-gray-600">Loading...</div>}>
        <RoleResetPasswordForm
          loginHref="/parent/login"
          title="Set New Parent Password"
          description="Paste your reset token and choose a new password."
          focusRingClass="focus:ring-2 focus:ring-indigo-600"
          buttonClass="bg-indigo-600"
          buttonHoverClass="hover:bg-indigo-700"
          linkClass="text-indigo-700 hover:text-indigo-800"
        />
      </Suspense>
    </div>
  );
}
