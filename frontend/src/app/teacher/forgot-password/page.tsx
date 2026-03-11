import RoleForgotPasswordForm from '@/components/forms/RoleForgotPasswordForm';

export default function TeacherForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-600 via-teal-600 to-cyan-600 flex items-center justify-center px-4 py-8">
      <RoleForgotPasswordForm
        role="TEACHER"
        loginHref="/teacher/login"
        title="Teacher Password Recovery"
        description="Enter your teacher email to receive a password reset link."
        placeholder="admin@fourierschool.com"
        focusRingClass="focus:ring-2 focus:ring-green-600"
        buttonClass="bg-green-600"
        buttonHoverClass="hover:bg-green-700"
        linkClass="text-green-700 hover:text-green-800"
      />
    </div>
  );
}
