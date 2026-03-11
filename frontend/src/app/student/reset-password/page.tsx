import { Suspense } from 'react';
import RoleResetPasswordForm from '@/components/forms/RoleResetPasswordForm';

export default function StudentResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700 flex items-center justify-center px-4 py-8">
      <Suspense fallback={<div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center text-gray-600">Loading...</div>}>
        <RoleResetPasswordForm
          loginHref="/student/login"
          title="Set New Student Password"
          description="Paste your reset token and choose a new password."
          focusRingClass="focus:ring-2 focus:ring-purple-600"
          buttonClass="bg-purple-600"
          buttonHoverClass="hover:bg-purple-700"
          linkClass="text-purple-700 hover:text-purple-800"
        />
      </Suspense>
    </div>
  );
}
