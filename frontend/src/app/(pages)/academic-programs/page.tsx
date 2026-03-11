import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';
import StatCard from '@/components/ui/StatCard';

export default function AcademicProgramsPage() {
  return (
    <Layout>
      <PageHeader 
        title="Academic Programs" 
        subtitle="Comprehensive educational pathways from Early Years to Advanced Level"
        backgroundImage="/images/IMG-20250724-WA0017.jpg"
      />

      {/* Program Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Excellence Across All <span className="text-gradient">Learning Stages</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Fourier International School offers comprehensive educational programs across three distinct divisions, 
            each designed to meet the developmental needs and learning styles of students at different age ranges.
          </p>
        </div>

        {/* Program Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
          <StatCard 
            value="Ages 1-5" 
            label="Early Years Foundation Stage"
            color="yellow"
          />
          <StatCard 
            value="Ages 6-11" 
            label="Primary School"
            color="purple"
          />
          <StatCard 
            value="Ages 11-16" 
            label="Secondary School"
            color="blue"
          />
          <StatCard 
            value="Ages 17+" 
            label="A-Level Program"
            color="green"
          />
        </div>
      </Section>

      {/* Early Years Foundation Stage */}
      <Section background="yellow">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Early Years Foundation Stage (EYFS)
            </h2>
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-school-yellow-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">Age Range: 1-5 years</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-school-yellow-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">British EYFS Framework</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-school-yellow-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">Play-based Learning</span>
              </div>
            </div>
            
            <p className="text-gray-600 leading-relaxed mb-6">
              Our Early Years program follows the British Early Years Foundation Stage (EYFS) framework, 
              emphasizing learning through play, exploration, and structured activities. We provide a nurturing 
              environment where young minds begin their educational journey.
            </p>

            <div className="bg-white rounded-lg p-6 shadow-lg">
              <h4 className="font-semibold text-gray-800 mb-3">Class Levels:</h4>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center p-3 bg-school-yellow-50 rounded-lg">
                  <div className="font-semibold text-gray-700">Creche</div>
                  <div className="text-sm text-gray-600">Ages 1-2</div>
                </div>
                <div className="text-center p-3 bg-school-yellow-50 rounded-lg">
                  <div className="font-semibold text-gray-700">Playgroup</div>
                  <div className="text-sm text-gray-600">Ages 2-3</div>
                </div>
                <div className="text-center p-3 bg-school-yellow-50 rounded-lg">
                  <div className="font-semibold text-gray-700">Kindergarten</div>
                  <div className="text-sm text-gray-600">Ages 3-4</div>
                </div>
                <div className="text-center p-3 bg-school-yellow-50 rounded-lg">
                  <div className="font-semibold text-gray-700">Reception</div>
                  <div className="text-sm text-gray-600">Ages 4-5</div>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Seven Areas of Learning</h3>
            <div className="space-y-4">
              <ContentCard
                variant="compact"
                title="Communication and Language"
                content="Developing speaking, listening, and understanding skills through storytelling, conversations, and interactive activities."
                icon={<span className="text-school-yellow-600 text-xl">💬</span>}
              />
              <ContentCard
                variant="compact"
                title="Physical Development"
                content="Building motor skills, coordination, and healthy habits through play and structured physical activities."
                icon={<span className="text-school-yellow-600 text-xl">🏃‍♂️</span>}
              />
              <ContentCard
                variant="compact"
                title="Personal, Social & Emotional"
                content="Fostering self-confidence, emotional regulation, and social skills in a caring environment."
                icon={<span className="text-school-yellow-600 text-xl">💝</span>}
              />
              <ContentCard
                variant="compact"
                title="Literacy & Mathematics"
                content="Introduction to reading, writing, numbers, and basic mathematical concepts through fun activities."
                icon={<span className="text-school-yellow-600 text-xl">📚</span>}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Primary School */}
      <Section background="purple">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Primary School Curriculum</h3>
            <div className="grid grid-cols-2 gap-4">
              <ContentCard
                variant="compact"
                title="Key Stage 1"
                content="Years 1-3 (Ages 6-8): Building foundational literacy, numeracy, and learning skills."
                icon={<span className="text-royal-purple-600 text-xl">🎯</span>}
              />
              <ContentCard
                variant="compact"
                title="Key Stage 2"
                content="Years 4-6 (Ages 9-11): Advanced primary education with subject specialization."
                icon={<span className="text-royal-purple-600 text-xl">🚀</span>}
              />
            </div>
            
            <div className="mt-8 bg-white rounded-lg p-6 shadow-lg">
              <h4 className="font-semibold text-gray-800 mb-4">Core Subjects</h4>
              <div className="grid grid-cols-3 gap-3 text-sm">
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">English</div>
                  <div className="text-xs text-gray-600">Grammar, Literature, Writing</div>
                </div>
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">Mathematics</div>
                  <div className="text-xs text-gray-600">Number, Algebra, Geometry</div>
                </div>
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">Science</div>
                  <div className="text-xs text-gray-600">Biology, Chemistry, Physics</div>
                </div>
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">ICT</div>
                  <div className="text-xs text-gray-600">Computer Skills & Coding</div>
                </div>
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">French</div>
                  <div className="text-xs text-gray-600">Language & Culture</div>
                </div>
                <div className="bg-royal-purple-50 p-3 rounded text-center">
                  <div className="font-semibold">Arts</div>
                  <div className="text-xs text-gray-600">Music, Drama, Visual Arts</div>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Primary School Program
            </h2>
            <div className="space-y-4 mb-8">
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-royal-purple-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">Age Range: 6-11 years</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-royal-purple-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">Cambridge Primary Programme</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-3 h-3 bg-royal-purple-500 rounded-full"></div>
                <span className="text-lg font-semibold text-gray-700">Nigerian National Curriculum</span>
              </div>
            </div>
            
            <p className="text-gray-600 leading-relaxed mb-6">
              Our Primary program follows an integrated approach, combining the Nigerian National Curriculum 
              with the British Cambridge Primary Programme. Students receive a well-rounded education that 
              prepares them for both local and international assessments.
            </p>
            
            <div className="bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 text-white p-6 rounded-lg">
              <h4 className="font-semibold mb-3">Special Features:</h4>
              <ul className="space-y-2 text-sm">
                <li>• Weekly Assessment Tests (Director Assessment Test)</li>
                <li>• Smart boards and interactive learning</li>
                <li>• Emphasis on British English pronunciation</li>
                <li>• Individual attention for each student</li>
                <li>• Progressive academic monitoring</li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Secondary School */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Secondary School Excellence
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Our Secondary program offers multiple pathways to accommodate diverse student aspirations, 
            preparing them for university and beyond.
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <ContentCard
            variant="featured"
            title="Lower Secondary (Years 7-9)"
            content="Students study a broad, balanced curriculum aligned with Cambridge Lower Secondary standards, building foundational knowledge across core and elective subjects. Ages 11-13 years."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured" 
            title="IGCSE/WAEC Pathway (Years 10-11)"
            content="Students prepare for Cambridge IGCSE examinations and/or WASSCE, selecting 8-10 subjects including core subjects and electives. Ages 14-16 years."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M15.75 4.5V2.25a.75.75 0 00-1.5 0v2.25m0 0h-3v2.25m3-2.25h3.75a.75.75 0 000-1.5H15.75M4.5 6.75h3V9H4.5V6.75z" />
              </svg>
            }
          />
          
          <ContentCard
            variant="featured"
            title="A-Levels (Years 12-13)"
            content="Advanced specialization for university preparation. Students study 3-4 subjects in depth from Sciences, Mathematics, Business, Humanities, and Languages. Ages 16+ years."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12a7.5 7.5 0 0015 0m-15 0a7.5 7.5 0 1115 0m-15 0H3m16.5 0H21m-1.5 0H12m-8.457 3.077l1.41-.513m14.095-5.13l1.41-.513M5.106 17.785l1.15-.964m11.49-9.642l1.149-.964M7.501 19.795l.75-1.3m7.5-12.99l.75-1.3m-6.063 16.658l.26-1.477m2.605-14.772l.26-1.477m0 17.726l-.26-1.477M10.698 4.614l-.26-1.477M16.5 19.794l-.75-1.299M7.5 4.205L12 12m6.894 5.785l-1.149-.964M6.256 7.178l-1.15-.964m15.352 8.864l-1.41-.513M4.954 9.435l-1.41-.514M12.002 12l-3.75 6.495" />
              </svg>
            }
          />
        </div>

        {/* Starting Secondary Soon */}
        <div className="bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold text-gray-800 mb-4">
            🎉 Exciting News: Secondary School Opening Soon!
          </h3>
          <p className="text-lg text-gray-600 mb-6">
            We are proud to announce that our Secondary School operations will commence in 
            September 2026/2027 academic year with both day and boarding facilities.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-bold text-gray-800 mb-2">Day School</h4>
              <p className="text-gray-600 text-sm">Comprehensive academic programs with extracurricular activities</p>
            </div>
            <div className="bg-white p-4 rounded-lg shadow">
              <h4 className="font-bold text-gray-800 mb-2">Boarding Facilities</h4>
              <p className="text-gray-600 text-sm">Modern dormitories with full pastoral care and support</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Academic Achievement */}
      <Section background="gray">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-4">
            Academic Achievement Record
          </h2>
          <p className="text-xl text-gray-600">
            Outstanding results that speak to our educational excellence
          </p>
        </div>
        
        <div className="grid md:grid-cols-3 gap-8 mb-12">
          <StatCard 
            value="98%" 
            label="Common Entrance Pass Rate"
            color="green"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
              </svg>
            }
          />
          <StatCard 
            value="45%" 
            label="Scored 240+ (Excellent)"
            color="purple"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M15.75 4.5V2.25a.75.75 0 00-1.5 0v2.25m0 0h-3v2.25m3-2.25h3.75a.75.75 0 000-1.5H15.75M4.5 6.75h3V9H4.5V6.75z" />
              </svg>
            }
          />
          <StatCard 
            value="90%" 
            label="Federal Unity School Entry"
            color="blue"
            icon={
              <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            }
          />
        </div>

        <div className="bg-royal-purple-600 text-white rounded-xl p-8 text-center">
          <h3 className="text-2xl font-bold mb-4">Ready to Enroll?</h3>
          <p className="mb-6 opacity-90">
            Join our community of academic excellence and discover your child's potential 
            across our comprehensive academic programs.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-secondary">
              Start Application
            </a>
            <a href="/curriculum" className="btn-outline border-white text-white hover:bg-white hover:text-royal-purple-600">
              View Full Curriculum
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}