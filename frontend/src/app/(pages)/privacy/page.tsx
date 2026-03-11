import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';

export default function PrivacyPage() {
  return (
    <Layout>
      <PageHeader
        title="Privacy Policy"
        subtitle="How we collect, use, and protect personal information across our school platforms."
        backgroundImage="/images/3.jpg"
      />

      <Section background="white">
        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Information We Collect</h2>
            <p>
              We collect information provided during admissions, enrollment, and portal usage. This includes
              contact details, student records, and academic information needed to deliver school services.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">How We Use Information</h2>
            <ul className="list-disc pl-6 space-y-2">
              <li>Process applications and manage enrollment.</li>
              <li>Communicate academic updates and fee information.</li>
              <li>Maintain secure student records and reports.</li>
              <li>Improve school services and learning experiences.</li>
            </ul>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Data Protection</h2>
            <p>
              We use access controls, encryption where applicable, and staff training to safeguard personal data.
              Only authorized staff can access sensitive information.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Contact</h2>
            <p>
              For privacy-related questions, email us at <strong>admin@fourierschool.com</strong>.
            </p>
          </div>
        </div>
      </Section>
    </Layout>
  );
}
