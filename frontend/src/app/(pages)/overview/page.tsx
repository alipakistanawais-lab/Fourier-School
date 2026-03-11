import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';
import StatCard from '@/components/ui/StatCard';

export default function OverviewPage() {
  return (
    <Layout>
      <PageHeader 
        title="School Overview" 
        subtitle="A premier co-educational private institution in the heart of Akure, Ondo State, Nigeria"
        backgroundImage="/images/IMG-20250724-WA0013.jpg"
      />

      {/* Introduction */}
      <Section background="white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-800 mb-6">
              Welcome to Fourier International School
            </h2>
            <p className="text-xl text-gray-600 leading-relaxed mb-8">
              Established in 2016, we have consistently delivered world-class education to students from ages 1 to 16 years. 
              Our school combines the rigour of international curricula with the richness of Nigerian cultural values, 
              creating well-rounded global citizens who excel academically, socially, and morally.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Our Story</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Founded by Engr. OMOSUYI Olumide Abayomi, an internationally acclaimed educator and entrepreneur 
                with over 20 years of experience in school settings, curriculum development and educational administration, 
                Fourier International School was born out of a vision to provide Nigerian children with access to 
                globally competitive education without leaving their home country.
              </p>
              <p className="text-gray-600 leading-relaxed">
                What started as a modest facility with 23 students has grown into a thriving institution with over 300 students.
              </p>
            </div>
            <div className="bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 p-8 rounded-xl">
              <h4 className="text-xl font-semibold text-gray-800 mb-4">Quick Facts</h4>
              <ul className="space-y-3 text-gray-600">
                <li><strong>Founded:</strong> 2016</li>
                <li><strong>Age Range:</strong> 1-16 years</li>
                <li><strong>Type:</strong> Co-educational Private International School</li>
                <li><strong>Campus Size:</strong> 6 plots of purpose-built educational facilities</li>
                <li><strong>Total Enrollment:</strong> 300+ students</li>
                <li><strong>Student-Teacher Ratio:</strong> 15:1</li>
                <li><strong>Average Class Size:</strong> 15-20 students</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* School Statistics */}
      <Section background="gray">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Our Achievements</h2>
          <p className="text-xl text-gray-600">Excellence in numbers that speak for themselves</p>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <StatCard 
            value="300+" 
            label="Students Enrolled" 
            color="purple"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            }
          />
          <StatCard 
            value="25" 
            label="Expert Teachers" 
            color="yellow"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            }
          />
          <StatCard 
            value="15:1" 
            label="Student-Teacher Ratio" 
            color="blue"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25zM6.75 12h.008v.008H6.75V12zm0 3h.008v.008H6.75V15zm0 3h.008v.008H6.75V18z" />
              </svg>
            }
          />
          <StatCard 
            value="10+" 
            label="Years of Excellence" 
            color="green"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M15.75 4.5V2.25a.75.75 0 00-1.5 0v2.25m0 0h-3v2.25m3-2.25h3.75a.75.75 0 000-1.5H15.75M4.5 6.75h3V9H4.5V6.75z" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Location & Safety */}
      <Section background="white">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Prime Location & Safety
            </h2>
            <p className="text-gray-600 leading-relaxed mb-6">
              Our school is located in a safe residential environment at Grace Garden City, 
              behind State Security Bureau (S.I.B.) Alagbaka phase 2. The location is 
              strategically chosen for security and accessibility.
            </p>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                <p className="text-gray-600">Surrounded by 3 major police stations</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                <p className="text-gray-600">Well-policed estate under Nigeria Civil Defence and Security Corps surveillance</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                <p className="text-gray-600">Internal security services provided by school management</p>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                <p className="text-gray-600">Built on 6 plots of purpose-built educational facilities</p>
              </div>
            </div>
          </div>
          <div className="bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 p-8 rounded-xl text-white">
            <h3 className="text-2xl font-bold mb-6">Security Priority</h3>
            <p className="mb-6 opacity-90">
              At Fourier, we consider health, safety and security as our optimum priority. 
              Our security system is very effective with well-defined security architecture 
              that is strictly implemented and reviewed from time to time.
            </p>
            <div className="bg-white bg-opacity-20 rounded-lg p-4">
              <h4 className="font-semibold mb-2">24/7 Safety Features:</h4>
              <ul className="space-y-1 text-sm opacity-90">
                <li>• CCTV monitoring system</li>
                <li>• Professional security personnel</li>
                <li>• Controlled access points</li>
                <li>• Emergency response protocols</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Accreditation & Memberships */}
      <Section background="gray">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Accreditation & Recognition</h2>
          <p className="text-xl text-gray-600">Officially recognized and accredited by leading educational bodies</p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8">
          <ContentCard
            title="Ministry of Education"
            content="Fully registered with the Ondo State Ministry of Education, ensuring compliance with national educational standards."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
              </svg>
            }
          />
          <ContentCard
            title="NAPPS Member"
            content="Proud member of the National Association of Private School Proprietors (NAPPS), upholding high standards of private education."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
            }
          />
          <ContentCard
            title="AISA Member"
            content="Member of the Association of International Schools in Africa (AISA), connecting us to a network of excellence across the continent."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Chairman's Message Preview */}
      <Section background="purple">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">Message from Our Chairman & CEO</h2>
          <p className="text-xl text-gray-600">A vision for educational excellence</p>
        </div>
        
        <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-lg p-8">
          <div className="flex items-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mr-4">
              <span className="text-white font-bold text-2xl">O</span>
            </div>
            <div>
              <h3 className="text-xl font-bold text-gray-800">Engr. OMOSUYI Olumide Abayomi</h3>
              <p className="text-gray-600">Chairman & Chief Executive Officer</p>
            </div>
          </div>
          
          <blockquote className="text-lg text-gray-700 leading-relaxed italic mb-6">
            "At Fourier International School, we are committed to academic excellence and integrity. 
            This means excellence in everything we do, striving for the highest standards with the highest 
            level of integrity, and having expectations that our prospective pupils will do the same."
          </blockquote>
          
          <p className="text-gray-600">
            A school is not about bricks and mortar, it is about the people in it and here we have 
            the best minds who have the interest of the children at heart. I hope you will feel 
            that you want to be part of our ethos, our vision, and make us your first choice for 
            your children's education.
          </p>
        </div>
      </Section>
    </Layout>
  );
}