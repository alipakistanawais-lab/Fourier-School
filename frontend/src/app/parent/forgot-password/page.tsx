import RoleForgotPasswordForm from '@/components/forms/RoleForgotPasswordForm';

export default function ParentForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center px-4 py-8">
      <RoleForgotPasswordForm
        role="PARENT"
        loginHref="/parent/login"
        title="Parent Password Recovery"
        description="Enter your parent email to receive a password reset link."
        placeholder="admin@fourierschool.com"
        focusRingClass="focus:ring-2 focus:ring-indigo-600"
        buttonClass="bg-indigo-600"
        buttonHoverClass="hover:bg-indigo-700"
        linkClass="text-indigo-700 hover:text-indigo-800"
      />
    </div>
  );
}
