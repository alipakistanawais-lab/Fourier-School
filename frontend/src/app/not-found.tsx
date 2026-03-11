import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-lg w-full bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
        <p className="text-sm font-semibold text-purple-700">404</p>
        <h1 className="text-3xl font-bold text-gray-900 mt-2">Page not found</h1>
        <p className="text-gray-600 mt-3">The page you are looking for does not exist or has been moved.</p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link href="/" className="px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition">Go Home</Link>
          <Link href="/help-support" className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">Get Support</Link>
        </div>
      </div>
    </div>
  );
}
