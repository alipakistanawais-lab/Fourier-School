'use client';

import Link from 'next/link';

export default function GlobalError({ reset }: { reset: () => void }) {
  return (
    <html>
      <body>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
          <div className="max-w-lg w-full bg-white rounded-2xl shadow-md border border-gray-100 p-8 text-center">
            <p className="text-sm font-semibold text-red-600">Something went wrong</p>
            <h1 className="text-3xl font-bold text-gray-900 mt-2">Unexpected application error</h1>
            <p className="text-gray-600 mt-3">Please try again. If the issue continues, contact support.</p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button onClick={reset} className="px-4 py-2 bg-purple-700 text-white rounded-lg hover:bg-purple-800 transition">Try Again</button>
              <Link href="/help-support" className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition">Help & Support</Link>
            </div>
          </div>
        </div>
      </body>
    </html>
  );
}
