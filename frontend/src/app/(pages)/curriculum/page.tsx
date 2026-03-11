import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';

export default function CurriculumPage() {
  return (
    <Layout>
      <PageHeader 
        title="Curriculum & Educational Approach" 
        subtitle="A comprehensive international curriculum that combines academic excellence with Nigerian cultural values"
        backgroundImage="/images/IMG-20250731-WA0026.jpg"
      />

      {/* Curriculum Framework */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Our <span className="text-gradient">Curriculum Framework</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Fourier International School employs a blended curriculum approach that combines the best of 
            international education standards with Nigerian cultural heritage and values.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Nigerian National Curriculum"
            content="Ensures cultural relevance and preparation for local examinations while maintaining national educational standards and local content knowledge."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Cambridge International"
            content="Global standardization and university readiness through EYFS, Cambridge Primary, Lower Secondary, IGCSE, and A-Level programs."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 21a9.004 9.004 0 008.716-6.747M12 21a9.004 9.004 0 01-8.716-6.747M12 21c2.485 0 4.5-4.03 4.5-9S14.485 3 12 3m0 18c-2.485 0-4.5-4.03-4.5-9S9.515 3 12 3m0 0a8.997 8.997 0 017.843 4.582M12 3a8.997 8.997 0 00-7.843 4.582m15.686 0A11.953 11.953 0 0112 10.5c-2.998 0-5.74-1.1-7.843-2.918m15.686 0A8.959 8.959 0 0121 12c0 .778-.099 1.533-.284 2.253m0 0A17.919 17.919 0 0112 16.5c-3.162 0-6.133-.815-8.716-2.247m0 0A9.015 9.015 0 013 12c0-1.605.42-3.113 1.157-4.418" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="21st Century Skills"
            content="Critical thinking, collaboration, communication, creativity, and digital literacy integrated throughout all learning experiences."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18v-5.25m0 0a6.01 6.01 0 001.5-.189m-1.5.189a6.01 6.01 0 01-1.5-.189m3.75 7.478a12.06 12.06 0 01-4.5 0m4.5 0a12.052 12.052 0 00-1.5-.189m-1.5.189a12.052 12.052 0 01-1.5-.189m4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75m-4.5 0V18.75" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Early Years Curriculum */}
      <Section background="yellow">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Early Years Foundation Stage (Ages 2-5)
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our Early Years program provides a nurturing environment where young minds begin their 
              educational journey through play-based learning and structured activities following the 
              British EYFS framework.
            </p>
            
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-800 mb-3">Learning Approach</h3>
                <ul className="space-y-2 text-gray-600">
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-school-yellow-500 rounded-full mt-2"></div>
                    <span>Play-based learning with structured activities</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-school-yellow-500 rounded-full mt-2"></div>
                    <span>Social and emotional development focus</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-school-yellow-500 rounded-full mt-2"></div>
                    <span>Early literacy and numeracy foundations</span>
                  </li>
                  <li className="flex items-start space-x-2">
                    <div className="w-2 h-2 bg-school-yellow-500 rounded-full mt-2"></div>
                    <span>Creative arts and physical development</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Seven Areas of Learning</h3>
            <div className="grid grid-cols-1 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Communication and Language</h4>
                <p className="text-sm text-gray-600">Listening, attention, understanding, and speaking skills development</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Physical Development</h4>
                <p className="text-sm text-gray-600">Moving and handling, health and self-care abilities</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Personal, Social & Emotional Development</h4>
                <p className="text-sm text-gray-600">Self-confidence, managing feelings, making relationships</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Literacy</h4>
                <p className="text-sm text-gray-600">Reading and writing skills foundation</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Mathematics</h4>
                <p className="text-sm text-gray-600">Numbers, shape, space and measures understanding</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Understanding the World</h4>
                <p className="text-sm text-gray-600">People, communities, and technology exploration</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Expressive Arts and Design</h4>
                <p className="text-sm text-gray-600">Exploring media, materials, and creative expression</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Primary Curriculum */}
      <Section background="purple">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Primary School Curriculum (Ages 6-11)
          </h2>
          <p className="text-xl text-gray-600">
            Building strong foundations in academic excellence and character development
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Core Subjects</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="English Language & Literature"
                content="Grammar, comprehension, creative writing, handwriting, spelling, punctuation, and literature appreciation with emphasis on British English pronunciation."
                icon={<span className="text-royal-purple-600 text-xl">📖</span>}
              />
              <ContentCard
                variant="compact"
                title="Mathematics"
                content="Mental mathematics, basic operations, geometry, quantitative reasoning, problem-solving, and practical application of mathematical concepts."
                icon={<span className="text-royal-purple-600 text-xl">🔢</span>}
              />
              <ContentCard
                variant="compact"
                title="Science"
                content="Biology, Chemistry, Physics fundamentals through hands-on experiments and inquiry-based learning in our purpose-built laboratory."
                icon={<span className="text-royal-purple-600 text-xl">🔬</span>}
              />
              <ContentCard
                variant="compact"
                title="Information & Communication Technology"
                content="Basic computer skills, coding fundamentals, digital literacy, and advanced programming languages in our Hi-Tech computer laboratory."
                icon={<span className="text-royal-purple-600 text-xl">💻</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Additional Subjects</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Humanities"
                content="History, Geography, and Civic Education to develop global awareness and cultural understanding of Nigeria and the world."
                icon={<span className="text-royal-purple-600 text-xl">🌍</span>}
              />
              <ContentCard
                variant="compact"
                title="French Language"
                content="Second language acquisition for global communication skills and cultural appreciation of French-speaking countries."
                icon={<span className="text-royal-purple-600 text-xl">🇫🇷</span>}
              />
              <ContentCard
                variant="compact"
                title="Creative Arts"
                content="Music, Drama, Visual Arts to foster creativity and artistic expression using our top-notch music laboratory equipment."
                icon={<span className="text-royal-purple-600 text-xl">🎨</span>}
              />
              <ContentCard
                variant="compact"
                title="Physical Education & Religious Studies"
                content="Physical fitness, team sports, health education, and moral education for holistic character development."
                icon={<span className="text-royal-purple-600 text-xl">⚽</span>}
              />
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Special Curriculum Features</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📊</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Director Assessment Test</h4>
              <p className="text-sm text-gray-600">Weekly assessment in key subjects to monitor academic growth and address learning gaps</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📱</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Smart Board Learning</h4>
              <p className="text-sm text-gray-600">Audio-visual learning with smart boards, projectors, and interactive technology in all classrooms</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🗣️</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">British English Emphasis</h4>
              <p className="text-sm text-gray-600">Focus on proper pronunciation and diction with the result that pupils speak pure British English</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Teaching Methodology */}
      <Section background="gray">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Our <span className="text-gradient">Teaching Methodology</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Innovative pedagogical approaches that engage students and promote deep learning
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Learning Approaches</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">👥</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Student-Centered Learning</h4>
                  <p className="text-gray-600">Active learning through hands-on activities, discussions, and projects rather than passive listening.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎯</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Differentiated Instruction</h4>
                  <p className="text-gray-600">Adapting teaching methods to accommodate diverse learning styles, abilities, and paces.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">💡</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Inquiry-Based Learning</h4>
                  <p className="text-gray-600">Students develop research skills, ask questions, investigate, and construct understanding.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Innovation & Technology</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">💻</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Technology Integration</h4>
                  <p className="text-gray-600">Digital tools, interactive whiteboards, and online resources enhance teaching and prepare for the digital world.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🔬</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Project-Based Learning</h4>
                  <p className="text-gray-600">Cross-curricular projects apply knowledge to real-world scenarios, fostering deeper understanding.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🌐</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Global Connections</h4>
                  <p className="text-gray-600">Teleconferencing facilities connect students with international peers and educational resources.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Assessment Methods */}
      <Section background="white">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Assessment & <span className="text-gradient">Reporting</span>
            </h2>
            <p className="text-xl text-gray-600">
              Comprehensive evaluation methods that track progress and celebrate achievements
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8 mb-12">
            <ContentCard
              title="Continuous Assessment"
              content="Ongoing feedback during learning through formative assessments, quizzes, class participation, and regular homework evaluations."
              icon={
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z" />
                </svg>
              }
            />
            <ContentCard
              title="Summative Evaluations"
              content="End-of-unit and term examinations, including standardized testing through Cambridge Checkpoints, IGCSE, WAEC/NECO, and A-Levels."
              icon={
                <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H15M8.25 12.75v-3m-2.25 0H4.5v-3.75a2.25 2.25 0 012.25-2.25h3.75m3 0a2.25 2.25 0 012.25-2.25h3.75a2.25 2.25 0 012.25 2.25v.75" />
                </svg>
              }
            />
          </div>
          
          <div className="bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Reporting Schedule</h3>
            <div className="grid md:grid-cols-3 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <h4 className="font-semibold text-gray-800 mb-2">Termly Reports</h4>
                <p className="text-gray-600 text-sm">Comprehensive academic and character development reports shared with parents three times per year</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <h4 className="font-semibold text-gray-800 mb-2">Parent Conferences</h4>
                <p className="text-gray-600 text-sm">Face-to-face meetings with teachers to discuss student progress and address concerns</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md text-center">
                <h4 className="font-semibold text-gray-800 mb-2">Portfolio Assessment</h4>
                <p className="text-gray-600 text-sm">Collection of student work over time showcasing growth and learning achievements</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Experience Our Curriculum Excellence
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            See how our comprehensive curriculum prepares students for academic success and life-long learning. 
            Schedule a visit to observe our innovative teaching methods in action.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Apply for Admission
            </a>
            <a href="/facilities" className="btn-outline text-lg px-8 py-4">
              Tour Our Facilities
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}