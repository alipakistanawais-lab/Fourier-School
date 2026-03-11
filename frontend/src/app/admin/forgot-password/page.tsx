import RoleForgotPasswordForm from '@/components/forms/RoleForgotPasswordForm';

export default function AdminForgotPasswordPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-purple-800 to-purple-600 flex items-center justify-center px-4 py-8">
      <RoleForgotPasswordForm
        role="ADMIN"
        loginHref="/admin/login"
        title="Admin Password Recovery"
        description="Enter your admin email to receive a password reset link."
        placeholder="admin@fourierschool.com"
        focusRingClass="focus:ring-2 focus:ring-purple-600"
        buttonClass="bg-purple-700"
        buttonHoverClass="hover:bg-purple-800"
        linkClass="text-purple-700 hover:text-purple-800"
      />
    </div>
  );
}
