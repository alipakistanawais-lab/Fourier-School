import Layout from '@/components/layout/Layout';

const supportChannels = [
  { title: 'General Help Desk', detail: 'admin@fourierschool.com' },
  { title: 'Admissions Team', detail: 'admin@fourierschool.com' },
  { title: 'Finance Office', detail: 'admin@fourierschool.com' },
  { title: 'Phone Support', detail: '+2349035090858' },
];

export default function HelpSupportPage() {
  return (
    <Layout>
      <section className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Help & Support</h1>
          <p className="mt-4 text-purple-100 max-w-3xl">
            Reach the right school team quickly for technical help, admissions guidance, billing questions, and parent support.
          </p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid md:grid-cols-2 gap-6">
          {supportChannels.map((item) => (
            <div key={item.title} className="rounded-xl border border-gray-200 shadow-sm p-6">
              <h2 className="text-xl font-semibold text-gray-900">{item.title}</h2>
              <p className="mt-2 text-gray-600">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
