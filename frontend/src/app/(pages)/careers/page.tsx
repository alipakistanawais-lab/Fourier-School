import Layout from '@/components/layout/Layout';

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

type PublicContentItem = {
  id: string;
  title: string;
  description: string;
  tag?: string | null;
  imageUrl?: string | null;
};

const resolveImageUrl = (value?: string | null): string => {
  const imagePath = String(value || '').trim();
  if (!imagePath) return '';
  if (imagePath.startsWith('/uploads/content/')) {
    return imagePath;
  }
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_BASE}${imagePath}`;
};

const fallbackOpenings: PublicContentItem[] = [
  { id: 'fallback-1', title: 'Mathematics Teacher', description: 'Deliver engaging mathematics lessons and support learners across grade levels.', tag: 'Full-time' },
  { id: 'fallback-2', title: 'Guidance Counselor', description: 'Provide student counseling support and social-emotional development programs.', tag: 'Full-time' },
  { id: 'fallback-3', title: 'Administrative Officer', description: 'Coordinate school operations and administrative services.', tag: 'Full-time' },
];

async function getCareers(): Promise<PublicContentItem[]> {
  try {
    const response = await fetch(`${API_BASE}/api/public-content/careers`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      return fallbackOpenings;
    }

    const result = await response.json().catch(() => null);
    if (!result?.success || !Array.isArray(result.data) || result.data.length === 0) {
      return fallbackOpenings;
    }

    return result.data;
  } catch {
    return fallbackOpenings;
  }
}

export default async function CareersPage() {
  const openings = await getCareers();

  return (
    <Layout>
      <section className="bg-gradient-to-r from-emerald-700 to-teal-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Careers</h1>
          <p className="mt-4 text-emerald-100">Join our mission to deliver excellent and values-driven education.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {openings.map((opening) => (
            <div key={opening.id} className="rounded-xl border border-gray-200 p-6">
              {opening.imageUrl && (
                <img
                  src={resolveImageUrl(opening.imageUrl)}
                  alt={opening.title}
                  className="mb-4 h-44 w-full rounded-lg object-cover"
                />
              )}
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-lg font-semibold text-gray-900">{opening.title}</h2>
                <span className="text-sm text-gray-500">{opening.tag || 'Position'}</span>
              </div>
              <p className="text-gray-600 mt-3">{opening.description}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
