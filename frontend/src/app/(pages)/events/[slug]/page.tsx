import Layout from '@/components/layout/Layout';

export default function EventDetailPage({ params }: { params: { slug: string } }) {
  const title = params.slug.replace(/-/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase());

  return (
    <Layout>
      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-sm text-indigo-700 font-semibold">Event Detail</p>
          <h1 className="text-4xl font-bold text-gray-900 mt-3">{title}</h1>
          <p className="text-gray-600 mt-6 leading-relaxed">
            This event detail page is ready for schedules, venue notes, registration guidance, and event contacts.
          </p>
        </div>
      </section>
    </Layout>
  );
}
