import Layout from '@/components/layout/Layout';

const faqs = [
  {
    question: 'How do I apply for admission?',
    answer: 'Use the admissions page to submit application details and required documents.',
  },
  {
    question: 'How can I track my application?',
    answer: 'Visit the track application page and enter your application reference details.',
  },
  {
    question: 'How do parents access student updates?',
    answer: 'Parents can request account access and then link their profile to their child account.',
  },
];

export default function FaqPage() {
  return (
    <Layout>
      <section className="bg-gradient-to-r from-indigo-700 to-purple-700 text-white py-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="text-4xl font-bold">Frequently Asked Questions</h1>
          <p className="mt-4 text-indigo-100">Quick answers to common admissions and portal questions.</p>
        </div>
      </section>

      <section className="py-16 bg-white">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          {faqs.map((item) => (
            <div key={item.question} className="rounded-xl border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900">{item.question}</h2>
              <p className="text-gray-600 mt-2">{item.answer}</p>
            </div>
          ))}
        </div>
      </section>
    </Layout>
  );
}
