import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';

export default function AccessibilityPage() {
  return (
    <Layout>
      <PageHeader
        title="Accessibility"
        subtitle="Our commitment to inclusive access for all students, parents, and staff."
        backgroundImage="/images/5.jpg"
      />

      <Section background="white">
        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Inclusive Design</h2>
            <p>
              We strive to design digital experiences that support accessibility best practices and inclusive
              learning for all users.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Assistance</h2>
            <p>
              If you experience any difficulty accessing content, please contact us so we can provide support
              or alternative access options.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Contact</h2>
            <p>
              Reach us at <strong>admin@fourierschool.com</strong> for accessibility assistance.
            </p>
          </div>
        </div>
      </Section>
    </Layout>
  );
}
