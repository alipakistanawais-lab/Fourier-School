import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';

export default function TermsPage() {
  return (
    <Layout>
      <PageHeader
        title="Terms of Service"
        subtitle="Guidelines for using our website, portals, and digital services."
        backgroundImage="/images/4.jpg"
      />

      <Section background="white">
        <div className="max-w-3xl mx-auto space-y-8 text-gray-700">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Use of Services</h2>
            <p>
              Our services are provided to support admissions, learning, and communication. Users must provide
              accurate information and use the platform responsibly.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Account Responsibility</h2>
            <p>
              Portal users are responsible for keeping login credentials secure. Report any unauthorized access
              immediately to the school.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Content Ownership</h2>
            <p>
              School content, branding, and materials are owned by Fourier International School and may not be
              reused without permission.
            </p>
          </div>

          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-3">Contact</h2>
            <p>
              For questions about these terms, contact <strong>admin@fourierschool.com</strong>.
            </p>
          </div>
        </div>
      </Section>
    </Layout>
  );
}
