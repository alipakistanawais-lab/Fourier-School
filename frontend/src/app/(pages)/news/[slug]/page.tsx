import Layout from '@/components/layout/Layout';

export default function NewsDetailPage({ params }: { params: { slug: string } }) {
  const headline = params.slug.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <Layout>
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-purple-700 font-semibold">News Detail</p>
          <h1 className="text-4xl font-bold text-gray-900 mt-3">{headline}</h1>
          <p className="text-gray-600 mt-6 leading-relaxed">
            This page presents the full update for this news item. Publish official school details, supporting media,
            and any timelines relevant to students, parents, and staff.
          </p>
        </div>
      </section>
    </Layout>
  );
}
