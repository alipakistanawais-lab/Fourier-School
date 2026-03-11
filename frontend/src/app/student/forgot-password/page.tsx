import RoleForgotPasswordForm from '@/components/forms/RoleForgotPasswordForm';

export default function StudentForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-500 via-purple-500 to-purple-700 flex items-center justify-center px-4 py-8">
      <RoleForgotPasswordForm
        role="STUDENT"
        loginHref="/student/login"
        title="Student Password Recovery"
        description="Enter your student email to receive a password reset link."
        placeholder="admin@fourierschool.com"
        focusRingClass="focus:ring-2 focus:ring-purple-600"
        buttonClass="bg-purple-600"
        buttonHoverClass="hover:bg-purple-700"
        linkClass="text-purple-700 hover:text-purple-800"
      />
    </div>
  );
}
