import Layout from '@/components/layout/Layout';

const API_BASE = `${process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:5000'}`;

type PublicContentItem = {
  id: string;
  title: string;
  description: string;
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

const fallbackStories: PublicContentItem[] = [
  {
    id: 'fallback-1',
    title: 'Ada K.',
    description: 'Won national science innovation award after graduating from Fourier School.',
  },
  {
    id: 'fallback-2',
    title: 'Chidi N.',
    description: 'Secured a full scholarship in engineering at a leading university.',
  },
  {
    id: 'fallback-3',
    title: 'Maryam S.',
    description: 'Launched a student community outreach initiative recognized regionally.',
  },
];

async function getStories(): Promise<PublicContentItem[]> {
  try {
    const response = await fetch(`${API_BASE}/api/public-content/alumni-success`, {
      cache: 'no-store'
    });

    if (!response.ok) {
      return fallbackStories;
    }

    const result = await response.json().catch(() => null);
    if (!result?.success || !Array.isArray(result.data) || result.data.length === 0) {
      return fallbackStories;
    }

    return result.data;
  } catch {
    return fallbackStories;
  }
}

export default async function AlumniSuccessPage() {
  const stories = await getStories();

  return (
    <Layout>
      <section className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Alumni Success</h1>
          <p className="mt-4 text-purple-100">Celebrating graduates making impact in academics, leadership, and community service.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-3 gap-6">
          {stories.map((story) => (
            <div key={story.id} className="rounded-xl border border-gray-200 p-6 shadow-sm">
              {story.imageUrl && (
                <img
                  src={resolveImageUrl(story.imageUrl)}
                  alt={story.title}
                  className="mb-4 h-44 w-full rounded-lg object-cover"
                />
              )}
              <h2 className="text-lg font-semibold text-gray-900">{story.title}</h2>
              <p className="text-gray-600 mt-3">{story.description}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
