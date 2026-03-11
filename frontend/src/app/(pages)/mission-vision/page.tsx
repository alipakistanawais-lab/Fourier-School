import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';

export default function MissionVisionPage() {
  return (
    <Layout>
      <PageHeader 
        title="Mission, Vision & Core Values" 
        subtitle="Preparing Global Citizens for Tomorrow's World"
        backgroundImage="/images/IMG-20250724-WA0014.jpg"
      />

      {/* Vision Statement */}
      <Section background="white">
        <div className="text-center mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-800 mb-8">
              Our <span className="text-gradient">Vision</span>
            </h2>
            <p className="text-2xl text-gray-700 leading-relaxed font-medium">
              To be the leading educational institution in Nigeria, recognized globally for academic excellence, 
              innovative teaching methodologies, and the development of well-rounded individuals who are unique 
              among numerous and valued by the society.
            </p>
          </div>
        </div>
      </Section>

      {/* Mission Statement */}
      <Section background="gray">
        <div className="text-center mb-16">
          <div className="max-w-4xl mx-auto">
            <h2 className="text-4xl font-bold text-gray-800 mb-8">
              Our <span className="text-gradient">Mission</span>
            </h2>
            <p className="text-xl text-gray-700 leading-relaxed">
              Fourier International School is committed to providing a nurturing, inclusive, and intellectually 
              stimulating environment where students develop critical thinking skills, cultural awareness, strong 
              moral character, and a lifelong love for learning through outstanding human resources and modern 
              learning facilities to match world class standards in a well cultured academic environment.
            </p>
          </div>
        </div>
      </Section>

      {/* Core Values */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-4">
            Our <span className="text-gradient">Core Values</span>
          </h2>
          <p className="text-xl text-gray-600">
            Our values form the foundation of everything we do, guiding our teaching and inspiring our students
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Excellence"
            content="We pursue the highest standards in all academic and co-curricular endeavors, challenging students to achieve their personal best and fostering a culture of continuous improvement."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M15.75 4.5V2.25a.75.75 0 00-1.5 0v2.25m0 0h-3v2.25m3-2.25h3.75a.75.75 0 000-1.5H15.75M4.5 6.75h3V9H4.5V6.75z" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Integrity"
            content="We foster honesty, ethical behavior, and accountability in all aspects of school life, building trustworthy and responsible individuals who stand for what is right."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured"
            title="Innovation"
            content="We embrace creativity, critical thinking, and problem-solving, preparing students to adapt and thrive in a rapidly changing world through innovative teaching methodologies."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m4.5 0a12.052 12.052 0 00-1.5-.189m-1.5.189a12.052 12.052 0 01-1.5-.189m4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured"
            title="Respect"
            content="We value diversity, promote cultural awareness, and treat all members of our community with dignity and kindness, celebrating our multicultural environment."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured"
            title="Community"
            content="We build strong partnerships among students, parents, staff, and the wider community, recognizing that education is a collaborative endeavor that requires everyone's involvement."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19.128a9.38 9.38 0 002.625.372 9.337 9.337 0 004.121-.952 4.125 4.125 0 00-7.533-2.493M15 19.128v-.003c0-1.113-.285-2.16-.786-3.07M15 19.128v.106A12.318 12.318 0 018.624 21c-2.331 0-4.512-.645-6.374-1.766l-.001-.109a6.375 6.375 0 0111.964-3.07M12 6.375a3.375 3.375 0 11-6.75 0 3.375 3.375 0 016.75 0zm8.25 2.25a2.625 2.625 0 11-5.25 0 2.625 2.625 0 015.25 0z" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured"
            title="Resilience"
            content="We develop perseverance, adaptability, and emotional strength, equipping students to overcome challenges and bounce back from setbacks with confidence and determination."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 13.5l10.5-11.25L12 10.5h8.25L9.75 21.75 12 13.5H3.75z" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Our Educational Philosophy */}
      <Section background="gray">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-gray-800 mb-4">
              Our Educational <span className="text-gradient">Philosophy</span>
            </h2>
            <p className="text-xl text-gray-600">
              Five pillars that define our approach to holistic education
            </p>
          </div>
          
          <div className="grid lg:grid-cols-5 md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🧠</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-3">Academic Excellence</h3>
              <p className="text-sm text-gray-600">Rigorous academics and genuine curiosity go hand in hand</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💎</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-3">Character Development</h3>
              <p className="text-sm text-gray-600">Building integrity, empathy, and ethical leadership</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💡</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-3">Innovation</h3>
              <p className="text-sm text-gray-600">Creativity, critical thinking, and problem-solving skills</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-3">Social Responsibility</h3>
              <p className="text-sm text-gray-600">Community service and making positive change in the world</p>
            </div>
            
            <div className="bg-white rounded-xl p-6 text-center shadow-lg hover:shadow-xl transition-shadow">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌍</span>
              </div>
              <h3 className="font-bold text-gray-800 mb-3">Global Perspective</h3>
              <p className="text-sm text-gray-600">Cultural competence and international understanding</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Ready to Join Our Community?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience how our mission, vision, and values translate into exceptional education 
            that prepares students for success in an ever-changing world.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Start Your Application
            </a>
            <a href="/contact" className="btn-outline text-lg px-8 py-4">
              Schedule a Visit
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}