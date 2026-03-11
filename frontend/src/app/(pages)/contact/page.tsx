import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';
import ContactInquiryForm from '@/components/forms/ContactInquiryForm';

export default function ContactPage() {
  return (
    <Layout>
      <PageHeader 
        title="Get in Touch with Us" 
        subtitle="We're here to answer your questions, schedule visits, and support your journey to joining our exceptional school community"
        backgroundImage="/images/IMG-20260306-WA0073.jpg"
      />

      {/* Contact Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Multiple Ways to <span className="text-gradient">Connect</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Whether you're a prospective parent seeking information, a current family with questions, 
            or a community member interested in our programs, we're committed to providing prompt, 
            helpful responses to all inquiries.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Visit Our Campus"
            content="Schedule a personal tour to experience our facilities, meet our faculty, observe classes in session, and get a true feel for our vibrant learning environment."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z"/>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5A7.5 7.5 0 0112 3a7.5 7.5 0 017.5 7.5z"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Phone & WhatsApp"
            content="Direct communication with our admissions team, administrative staff, and department heads for immediate answers to your questions and concerns."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Email & Online"
            content="Comprehensive email support, online inquiry forms, and digital communication channels for detailed questions and document sharing."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75"/>
              </svg>
            }
          />
        </div>
      </Section>

      {/* Contact Information */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Contact Information
          </h2>
          <p className="text-xl text-gray-600">
            Reach out to us through any of these convenient channels
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">General Contact</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="School Main Office"
                content="Primary contact for general inquiries, school information, and administrative matters during business hours."
                icon={<span className="text-royal-purple-600 text-xl">📞</span>}
              />
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="space-y-3">
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Phone:</span>
                    <span className="text-gray-600">+2349035090858</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">WhatsApp:</span>
                    <span className="text-gray-600">+2349035090858</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Email:</span>
                    <span className="text-gray-600">admin@fourierschool.com</span>
                  </p>
                </div>
              </div>
              
              <ContentCard
                variant="compact"
                title="Principal's Office"
                content="Direct contact with school leadership for policy matters, parent concerns, and educational discussions."
                icon={<span className="text-royal-purple-600 text-xl">🎓</span>}
              />
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="space-y-3">
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Phone:</span>
                    <span className="text-gray-600">+2349035090858</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Email:</span>
                    <span className="text-gray-600">admin@fourierschool.com</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Department Contacts</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Admissions Office"
                content="New student applications, enrollment processes, campus tours, and admission requirements information."
                icon={<span className="text-royal-purple-600 text-xl">📝</span>}
              />
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="space-y-3">
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Phone:</span>
                    <span className="text-gray-600">+2349035090858</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Email:</span>
                    <span className="text-gray-600">admin@fourierschool.com</span>
                  </p>
                </div>
              </div>
              
              <ContentCard
                variant="compact"
                title="Finance Office"
                content="Fee payments, financial assistance, scholarship information, and billing inquiries for current and prospective families."
                icon={<span className="text-royal-purple-600 text-xl">💰</span>}
              />
              <div className="bg-white p-6 rounded-lg shadow-md">
                <div className="space-y-3">
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Phone:</span>
                    <span className="text-gray-600">+2349035090858</span>
                  </p>
                  <p className="flex items-center space-x-3">
                    <span className="font-semibold text-gray-800 w-20">Email:</span>
                    <span className="text-gray-600">admin@fourierschool.com</span>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Office Hours</h3>
          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div>
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🕒</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Monday - Friday</h4>
              <p className="text-gray-600">7:30 AM - 4:30 PM</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📅</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Saturday</h4>
              <p className="text-gray-600">9:00 AM - 1:00 PM (Appointments Only)</p>
            </div>
            <div>
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🚫</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Sunday</h4>
              <p className="text-gray-600">Closed</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Contact Form */}
      <Section background="purple">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Send Us a <span className="text-gradient">Message</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Have specific questions or need detailed information? Fill out our contact form and we'll get back to you within 24 hours.
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <ContactInquiryForm />
        </div>
      </Section>

      {/* Location & Directions */}
      <Section background="gray">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Visit Our Campus
          </h2>
          <p className="text-xl text-gray-600">
            Located in the heart of Akure with easy access and ample parking
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Campus Address</h3>
            <div className="bg-white p-8 rounded-xl shadow-lg">
              <div className="flex items-start space-x-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">📍</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">School Location</h4>
                  <p className="text-gray-600">
                    Plot 123, Education Avenue<br/>
                    Gaga Area, Akure<br/>
                    Ondo State, Nigeria
                  </p>
                </div>
              </div>
              
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <span className="text-royal-purple-600">🚗</span>
                  <span className="text-gray-600">15 minutes from Akure Airport</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-royal-purple-600">🚌</span>
                  <span className="text-gray-600">Accessible by public transportation</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-royal-purple-600">🅿️</span>
                  <span className="text-gray-600">Free parking available on campus</span>
                </div>
                <div className="flex items-center space-x-3">
                  <span className="text-royal-purple-600">♿</span>
                  <span className="text-gray-600">Wheelchair accessible facilities</span>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Campus Tour Information</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Guided Campus Tours"
                content="Comprehensive 60-90 minute tours showcasing all facilities, meeting faculty, observing classes, and answering questions about our programs."
                icon={<span className="text-royal-purple-600 text-xl">🎯</span>}
              />
              <ContentCard
                variant="compact"
                title="Principal Meet & Greet"
                content="Personal meetings with school leadership to discuss educational philosophy, academic programs, and your child's specific needs and goals."
                icon={<span className="text-royal-purple-600 text-xl">🤝</span>}
              />
              <ContentCard
                variant="compact"
                title="Student Shadow Experience"
                content="Optional opportunity for prospective students to spend a day with current students to experience our classroom environment firsthand."
                icon={<span className="text-royal-purple-600 text-xl">👥</span>}
              />
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3">Schedule Your Visit</h4>
              <p className="text-gray-600 text-sm mb-4">
                Tours are available Monday through Friday during school hours and Saturday mornings by appointment. 
                We recommend scheduling visits in advance to ensure availability and personalized attention.
              </p>
              <div className="space-y-2 text-sm">
                <p><strong>Tour Times:</strong> 9:00 AM, 11:00 AM, 2:00 PM (Weekdays)</p>
                <p><strong>Saturday:</strong> 10:00 AM (Special appointment)</p>
                <p><strong>Duration:</strong> 60-90 minutes including Q&A</p>
              </div>
            </div>
          </div>
        </div>

        {/* Map Placeholder */}
        <div className="mt-16">
          <div className="bg-white rounded-xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Find Us on the Map</h3>
            <div className="bg-gray-200 rounded-lg p-16 text-center">
              <div className="w-24 h-24 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-4xl">🗺️</span>
              </div>
              <p className="text-gray-600 mb-4">Interactive Map Coming Soon</p>
              <p className="text-sm text-gray-500">
                Use GPS coordinates: 7.2571° N, 5.2058° E<br/>
                Or search "Fourier International School, Akure" on Google Maps
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=7.2571,5.2058"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-4 px-5 py-2 bg-royal-purple-600 hover:bg-royal-purple-700 text-white rounded-lg font-medium transition"
              >
                Open in Google Maps
              </a>
            </div>
          </div>
        </div>
      </Section>

      {/* FAQ Section */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Frequently Asked <span className="text-gradient">Questions</span>
          </h2>
          <p className="text-xl text-gray-600">
            Quick answers to common inquiries about our school and admission process
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto space-y-6">
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-2">What are your admission requirements?</h4>
            <p className="text-gray-600 text-sm">
              We require completed application forms, previous school records, birth certificate, medical information, 
              and student assessment. Age-appropriate placement is determined through evaluation and interview.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-2">Do you offer financial assistance?</h4>
            <p className="text-gray-600 text-sm">
              Yes, we provide merit-based scholarships and need-based financial aid. Contact our finance office 
              for confidential consultation about available assistance programs and payment plan options.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-2">What curriculum do you follow?</h4>
            <p className="text-gray-600 text-sm">
              We use a blended curriculum combining Nigerian National Standards with Cambridge International programs, 
              ensuring both local relevance and global preparation for our students.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-2">How can I schedule a campus tour?</h4>
            <p className="text-gray-600 text-sm">
              Contact our admissions office at +2349035090858 or email admin@fourierschool.com 
              to schedule a personalized campus tour during available time slots.
            </p>
          </div>
          
          <div className="bg-gray-50 rounded-lg p-6">
            <h4 className="font-semibold text-gray-800 mb-2">Do you provide transportation?</h4>
            <p className="text-gray-600 text-sm">
              Yes, we offer school bus services covering various routes in Akure. Transportation fees are separate 
              from tuition and vary based on distance. Contact us for route information and pricing.
            </p>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Ready to Start the Conversation?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            We're excited to meet you and your family! Whether you're ready to apply, want to schedule a visit, 
            or simply have questions about our programs, we're here to help guide you through every step of the process.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Apply Now
            </a>
            <a href="tel:+2349035090858" className="btn-outline text-lg px-8 py-4">
              Call Us Today
            </a>
          </div>
          
          <div className="mt-12 grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
            <div className="bg-white/10 backdrop-blur rounded-lg p-6 text-center">
              <h4 className="font-semibold text-gray-800 mb-2">Quick Response</h4>
              <p className="text-sm text-gray-600">We respond to all inquiries within 24 hours</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6 text-center">
              <h4 className="font-semibold text-gray-800 mb-2">Personal Attention</h4>
              <p className="text-sm text-gray-600">Every family receives individualized care and support</p>
            </div>
            <div className="bg-white/10 backdrop-blur rounded-lg p-6 text-center">
              <h4 className="font-semibold text-gray-800 mb-2">Expert Guidance</h4>
              <p className="text-sm text-gray-600">Our team provides comprehensive information and assistance</p>
            </div>
          </div>
        </div>
      </Section>
    </Layout>
  );
}