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

const fallbackNewsItems: PublicContentItem[] = [
  { id: 'fallback-1', title: 'Term Opening Ceremony Highlights', description: 'Highlights from our opening ceremony and welcome session for students.', date: '2026-09-05' },
  { id: 'fallback-2', title: 'Science Fair Registration Starts', description: 'Students can now register for this year’s science fair and innovation showcase.', date: '2026-09-10' },
  { id: 'fallback-3', title: 'Scholarship Opportunities for Senior Students', description: 'Application guidance and timelines for available scholarship opportunities.', date: '2026-09-15' },
];

async function getNewsItems(): Promise<PublicContentItem[]> {
  try {
    const response = await fetch(`${API_BASE}/api/public-content/news`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      return fallbackNewsItems;
    }

    const result = await response.json().catch(() => null);
    if (!result?.success || !Array.isArray(result.data) || result.data.length === 0) {
      return fallbackNewsItems;
    }

    return result.data;
  } catch {
    return fallbackNewsItems;
  }
}

export default async function NewsPage() {
  const newsItems = await getNewsItems();

  return (
    <Layout>
      <section className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">School News</h1>
          <p className="mt-4 text-purple-100">Latest updates from academics, student life, and administration.</p>
        </div>
      </section>
      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid gap-4">
          {newsItems.map((item) => (
            <article key={item.id} className="rounded-xl border border-gray-200 p-6 hover:shadow-md transition">
              {item.imageUrl && (
                <img
                  src={resolveImageUrl(item.imageUrl)}
                  alt={item.title}
                  className="mb-4 h-48 w-full rounded-lg object-cover"
                />
              )}
              <p className="text-sm text-gray-500">{item.date || 'Latest update'}</p>
              <h2 className="text-xl font-semibold text-gray-900 mt-2">{item.title}</h2>
              <p className="text-gray-600 mt-2">{item.description}</p>
            </article>
          ))}
        </div>
      </section>
    </Layout>
  );
}
