import { Suspense } from 'react';
import RoleResetPasswordForm from '@/components/forms/RoleResetPasswordForm';

export default function TeacherResetPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-teal-600 to-cyan-600 flex items-center justify-center px-4 py-8">
      <Suspense fallback={<div className="w-full max-w-md bg-white rounded-2xl shadow-2xl p-8 text-center text-gray-600">Loading...</div>}>
        <RoleResetPasswordForm
          loginHref="/teacher/login"
          title="Set New Teacher Password"
          description="Paste your reset token and choose a new password."
          focusRingClass="focus:ring-2 focus:ring-green-600"
          buttonClass="bg-green-600"
          buttonHoverClass="hover:bg-green-700"
          linkClass="text-green-700 hover:text-green-800"
        />
      </Suspense>
    </div>
  );
}
