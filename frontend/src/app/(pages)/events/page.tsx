import Layout from '@/components/layout/Layout';

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

type PublicContentItem = {
  id: string;
  title: string;
  description: string;
  date?: string | null;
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

const fallbackEvents: PublicContentItem[] = [
  { id: 'fallback-1', title: 'Cultural Day 2026', description: 'A celebration of creativity, heritage, and student performances.', date: '2026-10-02' },
  { id: 'fallback-2', title: 'Parent Forum - October Session', description: 'Interactive forum for school-parent collaboration and updates.', date: '2026-10-18' },
  { id: 'fallback-3', title: 'Speech and Prize Night', description: 'Annual recognition of student achievements and leadership.', date: '2026-12-20' },
];

async function getEvents(): Promise<PublicContentItem[]> {
  try {
    const response = await fetch(`${API_BASE}/api/public-content/events`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      return fallbackEvents;
    }

    const result = await response.json().catch(() => null);
    if (!result?.success || !Array.isArray(result.data) || result.data.length === 0) {
      return fallbackEvents;
    }

    return result.data;
  } catch {
    return fallbackEvents;
  }
}

export default async function EventsPage() {
  const events = await getEvents();

  return (
    <Layout>
      <section className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Events</h1>
          <p className="mt-4 text-indigo-100">Upcoming and featured events in our school community.</p>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-4">
          {events.map((item) => (
            <article key={item.id} className="rounded-xl border border-gray-200 p-6 hover:shadow-md transition">
              {item.imageUrl && (
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={item.title}
                  className="mb-4 h-48 w-full rounded-lg object-cover"
                />
              )}
              <p className="text-sm text-gray-500">{item.date || 'Upcoming event'}</p>
              <h2 className="text-xl font-semibold text-gray-900 mt-2">{item.title}</h2>
              <p className="text-gray-600 mt-2">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  );
}
