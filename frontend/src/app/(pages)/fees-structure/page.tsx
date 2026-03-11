import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';

const feeTiers = [
  {
    title: 'Early Years',
    subtitle: 'Nursery & Pre-Primary (Ages 2-5)',
    accent: 'border-royal-purple-500',
    highlight: 'text-royal-purple-600',
    items: [
      { label: 'Registration Fee', amount: 'NGN 50,000' },
      { label: 'Development Levy', amount: 'NGN 75,000' },
      { label: 'Tuition (per term)', amount: 'NGN 350,000' },
      { label: 'Feeding (per term)', amount: 'NGN 120,000' },
      { label: 'Books & Materials', amount: 'NGN 35,000' }
    ],
    total: 'NGN 630,000'
  },
  {
    title: 'Lower Primary',
    subtitle: 'Primary 1-3 (Ages 6-8)',
    accent: 'border-school-yellow-500',
    highlight: 'text-school-yellow-600',
    items: [
      { label: 'Registration Fee', amount: 'NGN 50,000' },
      { label: 'Development Levy', amount: 'NGN 75,000' },
      { label: 'Tuition (per term)', amount: 'NGN 400,000' },
      { label: 'Feeding (per term)', amount: 'NGN 130,000' },
      { label: 'Books & Materials', amount: 'NGN 45,000' }
    ],
    total: 'NGN 700,000'
  },
  {
    title: 'Upper Primary',
    subtitle: 'Primary 4-6 (Ages 9-11)',
    accent: 'border-royal-purple-500',
    highlight: 'text-royal-purple-600',
    items: [
      { label: 'Registration Fee', amount: 'NGN 50,000' },
      { label: 'Development Levy', amount: 'NGN 75,000' },
      { label: 'Tuition (per term)', amount: 'NGN 450,000' },
      { label: 'Feeding (per term)', amount: 'NGN 140,000' },
      { label: 'Books & Materials', amount: 'NGN 55,000' }
    ],
    total: 'NGN 770,000'
  }
];

const additionalFees = [
  { label: 'Uniform (one-time)', amount: 'NGN 65,000' },
  { label: 'Transport (optional, per term)', amount: 'NGN 120,000' },
  { label: 'After-school care (optional, per term)', amount: 'NGN 85,000' },
  { label: 'Exams & assessments (per term)', amount: 'NGN 35,000' }
];

export default function FeesStructurePage() {
  return (
    <Layout>
      <PageHeader
        title="Fees Structure"
        subtitle="Clear, structured tuition details with flexible payment options and transparent term breakdowns."
        backgroundImage="/images/2.jpg"
      />

      <Section background="white">
        <div className="text-center mb-12">
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            Our fees cover tuition, academic resources, and access to learning technology. Optional services
            like transport and after-school care are listed separately for clarity.
          </p>
        </div>

        <div className="grid gap-8 lg:grid-cols-3">
          {feeTiers.map((tier) => (
            <div
              key={tier.title}
              className={`bg-white rounded-2xl border-t-4 ${tier.accent} shadow-lg p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl`}
            >
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900">{tier.title}</h3>
                <p className="text-sm text-gray-600 mt-1">{tier.subtitle}</p>
              </div>

              <div className="space-y-3">
                {tier.items.map((item) => (
                  <div key={item.label} className="flex items-center justify-between text-sm text-gray-700">
                    <span>{item.label}</span>
                    <span className="font-semibold text-gray-900">{item.amount}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 pt-4 border-t border-gray-200 flex items-center justify-between">
                <span className="text-sm font-semibold text-gray-700">Total per Term</span>
                <span className={`text-xl font-bold ${tier.highlight}`}>{tier.total}</span>
              </div>
            </div>
          ))}
        </div>
      </Section>

      <Section background="yellow">
        <div className="grid gap-10 lg:grid-cols-2 items-start">
          <div className="bg-white rounded-2xl shadow-lg p-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">Additional Services</h3>
            <p className="text-gray-600 mb-6">
              Optional fees for add-on services and enrichment. These can be selected per term.
            </p>
            <div className="space-y-4">
              {additionalFees.map((fee) => (
                <div
                  key={fee.label}
                  className="flex items-center justify-between rounded-xl border border-gray-200 px-4 py-3 transition-all duration-300 hover:border-royal-purple-300 hover:bg-royal-purple-50"
                >
                  <span className="text-gray-700 text-sm">{fee.label}</span>
                  <span className="font-semibold text-gray-900">{fee.amount}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-royal-purple-600 text-white rounded-2xl p-8 shadow-xl">
            <h3 className="text-2xl font-bold mb-4">Payment Highlights</h3>
            <ul className="space-y-4 text-sm text-white/90">
              <li className="flex items-start gap-3">
                <span className="text-school-yellow-300">●</span>
                Termly, bi-annual, and annual payment plans available.
              </li>
              <li className="flex items-start gap-3">
                <span className="text-school-yellow-300">●</span>
                Early payment discounts for full-year commitments.
              </li>
              <li className="flex items-start gap-3">
                <span className="text-school-yellow-300">●</span>
                Sibling enrollment benefits for families with multiple students.
              </li>
              <li className="flex items-start gap-3">
                <span className="text-school-yellow-300">●</span>
                Transparent receipts and digital confirmations provided.
              </li>
            </ul>
            <div className="mt-6 bg-white/10 rounded-xl p-4">
              <p className="text-sm text-white/80">
                Need a custom plan? Contact admissions for tailored payment schedules.
              </p>
            </div>
          </div>
        </div>
      </Section>
    </Layout>
  );
}
