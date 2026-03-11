'use client';

import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';
import ApplicationForm from '@/components/forms/ApplicationForm';

export default function AdmissionsPage() {
  return (
    <Layout>
      <PageHeader 
        title="Join Fourier International School" 
        subtitle="Begin your child's journey to academic excellence and personal growth in our nurturing, international educational environment"
        backgroundImage="/images/IMG-20260306-WA0041.jpg"
      />

      {/* Admissions Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Admissions <span className="text-gradient">Information</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            We welcome students from diverse backgrounds who demonstrate academic potential, 
            good character, and readiness to contribute positively to our school community. 
            Our admissions process is designed to ensure the best fit for each student's educational journey.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Rolling Admissions"
            content="Applications are accepted throughout the year, with immediate assessment and notification for qualified candidates seeking to join our diverse learning community."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 3v2.25M17.25 3v2.25M3 18.75V7.5a2.25 2.25 0 012.25-2.25h13.5A2.25 2.25 0 0121 7.5v11.25m-18 0A2.25 2.25 0 005.25 21h13.5a2.25 2.25 0 002.25-2.25m-18 0v-7.5A2.25 2.25 0 005.25 9h13.5a2.25 2.25 0 002.25 2.25v7.5m-18 0h18"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Age-Appropriate Classes"
            content="Nursery (Ages 2-3), Pre-Primary (Ages 4-5), Primary (Ages 6-11) with placement based on academic readiness and social-emotional development assessment."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Assessment & Interview"
            content="Comprehensive evaluation including academic assessment, behavioral observation, parent interview, and school readiness evaluation to ensure success."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"/>
              </svg>
            }
          />
        </div>
      </Section>

      {/* Admission Requirements */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Admission Requirements
          </h2>
          <p className="text-xl text-gray-600">
            Essential documents and criteria for successful application
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Required Documents</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Application Form"
                content="Completed online application form with accurate student and family information, educational history, and emergency contact details."
                icon={<span className="text-royal-purple-600 text-xl">📋</span>}
              />
              <ContentCard
                variant="compact"
                title="Academic Records"
                content="Previous school reports, transcripts, and academic certificates. Transfer students require official records from current/previous schools."
                icon={<span className="text-royal-purple-600 text-xl">📚</span>}
              />
              <ContentCard
                variant="compact"
                title="Birth Certificate"
                content="Official birth certificate or age declaration affidavit to verify student age for appropriate grade placement and registration."
                icon={<span className="text-royal-purple-600 text-xl">🆔</span>}
              />
              <ContentCard
                variant="compact"
                title="Medical Information"
                content="Health records, immunization certificates, and any special medical needs or dietary requirements for student safety and care."
                icon={<span className="text-royal-purple-600 text-xl">🏥</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Additional Requirements</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Passport Photographs"
                content="Recent passport-size photographs of the student for identification purposes and school records documentation."
                icon={<span className="text-royal-purple-600 text-xl">📸</span>}
              />
              <ContentCard
                variant="compact"
                title="Character Reference"
                content="Letter of recommendation from previous school or character reference from community leader highlighting behavior and attitude."
                icon={<span className="text-royal-purple-600 text-xl">📝</span>}
              />
              <ContentCard
                variant="compact"
                title="Financial Capability"
                content="Evidence of ability to meet tuition obligations and commitment to completing the academic program successfully."
                icon={<span className="text-royal-purple-600 text-xl">💰</span>}
              />
              <ContentCard
                variant="compact"
                title="Parent Statement"
                content="Written statement from parents/guardians outlining educational goals, expectations, and commitment to school community involvement."
                icon={<span className="text-royal-purple-600 text-xl">✍️</span>}
              />
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Application Process Timeline</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📝</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Submit Application</h4>
              <p className="text-sm text-gray-600">Complete online form and submit required documents</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📞</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Review & Contact</h4>
              <p className="text-sm text-gray-600">Application review and interview scheduling within 48 hours</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Assessment</h4>
              <p className="text-sm text-gray-600">Student evaluation and parent interview process</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎉</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Decision</h4>
              <p className="text-sm text-gray-600">Admission decision and enrollment confirmation</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Application Form */}
      <Section background="purple">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Online <span className="text-gradient">Application Form</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Begin your child's educational journey with us by completing this comprehensive application form
          </p>
        </div>
        
        <ApplicationForm />
      </Section>

      {/* Contact Information */}
      <Section background="gray">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Need Assistance?
          </h2>
          <p className="text-xl text-gray-600">
            Our admissions team is here to help guide you through the application process
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8">
          <ContentCard
            title="Visit Our Campus"
            content="Schedule a campus tour to experience our facilities firsthand and meet our dedicated faculty and staff."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25C12 14.642 4.5 10.5 4.5 10.5A7.5 7.5 0 0112 3a7.5 7.5 0 017.5 7.5z"/>
              </svg>
            }
          />
          <ContentCard
            title="Speak with Admissions"
            content="Call our admissions office for personalized guidance and answers to your specific questions about enrollment."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/>
              </svg>
            }
          />
          <ContentCard
            title="Email Support"
            content="Send detailed questions about admissions, requirements, or school programs to our dedicated support team."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
              </svg>
            }
          />
        </div>

        <div className="mt-16 max-w-3xl mx-auto text-center">
          <div className="bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4">Ready to Get Started?</h3>
            <p className="text-gray-600 mb-6">
              Join the Fourier International School family and give your child the foundation for lifelong success. 
              Our admissions team is excited to welcome new students who will thrive in our nurturing, academically 
              rigorous environment.
            </p>
            <div className="space-y-4">
              <p className="font-semibold text-gray-800">
                📞 Phone: +2349035090858
              </p>
              <p className="font-semibold text-gray-800">
                📧 Email: admin@fourierschool.com
              </p>
              <p className="font-semibold text-gray-800">
                📍 Address: Grace Garden City, Alagbaka, Akure, Ondo State, Nigeria
              </p>
              <p className="text-gray-700">
                Interactive Map Coming Soon
              </p>
              <p className="text-gray-700">
                Use GPS coordinates: 7.2571° N, 5.2058° E
              </p>
              <p className="text-gray-700">
                Or search "Fourier International School, Akure" on Google Maps
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=7.2571,5.2058"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block px-5 py-2 bg-royal-purple-600 hover:bg-royal-purple-700 text-white rounded-lg font-medium transition"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      </Section>
    </Layout>
  );
}