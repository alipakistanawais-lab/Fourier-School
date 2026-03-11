import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';

export default function FacultyPage() {
  return (
    <Layout>
      <PageHeader 
        title="Our Exceptional Faculty & Staff" 
        subtitle="Dedicated educators and experienced professionals committed to nurturing academic excellence and character development in every student"
        backgroundImage="/images/IMG-20250731-WA0024.jpg"
      />

      {/* Leadership Team */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            School <span className="text-gradient">Leadership</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Our experienced leadership team brings decades of educational expertise, 
            innovative vision, and unwavering commitment to student success.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Principal/Head of School"
            content="Educational leadership with extensive experience in international curriculum development, school administration, and academic excellence. Masters degree in Education with specialized training in modern pedagogical approaches."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Vice Principal/Academic Director"
            content="Curriculum specialist and academic coordinator with expertise in Cambridge International programs, assessment strategies, and teacher development. Advanced degree in Educational Administration and Supervision."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Director of Administration"
            content="Operations and administrative leadership ensuring smooth daily functions, student services, parent relations, and facility management. MBA with extensive experience in educational institutions management."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20.25 14.15v4.25c0 1.094-.787 2.036-1.872 2.18-2.087.277-4.216.42-6.378.42s-4.291-.143-6.378-.42c-1.085-.144-1.872-1.086-1.872-2.18v-4.25m16.5 0a2.18 2.18 0 00.75-1.661V8.706c0-1.081-.768-2.015-1.837-2.175a48.114 48.114 0 00-3.413-.387m4.5 8.006c-.194.165-.42.295-.673.38A23.978 23.978 0 0112 15.75c-2.648 0-5.195-.429-7.577-1.22a2.016 2.016 0 01-.673-.38m0 0A2.18 2.18 0 013 12.489V8.706c0-1.081.768-2.015 1.837-2.175a48.111 48.111 0 013.413-.387m7.5 0V5.25A2.25 2.25 0 0013.5 3h-3a2.25 2.25 0 00-2.25 2.25v.894m7.5 0a48.667 48.667 0 00-7.5 0M12 12.75h.008v.008H12v-.008z" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Teaching Faculty */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Our Qualified Teaching Staff
          </h2>
          <p className="text-xl text-gray-600">
            Highly qualified educators with diverse expertise and passion for student success
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Academic Faculty</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="English Language & Literature Teachers"
                content="Bachelor's and Master's degrees in English, Literature, and Linguistics. Specialized training in Cambridge English curriculum with emphasis on British English pronunciation and communication skills."
                icon={<span className="text-royal-purple-600 text-xl">📚</span>}
              />
              <ContentCard
                variant="compact"
                title="Mathematics Specialists"
                content="Advanced degrees in Mathematics and Mathematics Education. Expert knowledge of progressive teaching methods, problem-solving techniques, and mathematical reasoning development."
                icon={<span className="text-royal-purple-600 text-xl">🧮</span>}
              />
              <ContentCard
                variant="compact"
                title="Science Educators"
                content="Qualified teachers in Biology, Chemistry, and Physics with laboratory experience. Hands-on experimental approach to scientific learning and inquiry-based instruction methods."
                icon={<span className="text-royal-purple-600 text-xl">🔬</span>}
              />
              <ContentCard
                variant="compact"
                title="Technology & Computer Science"
                content="IT professionals and educators with expertise in programming, digital literacy, and modern technology integration in educational settings."
                icon={<span className="text-royal-purple-600 text-xl">💻</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Specialized Instructors</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="French Language Instructors"
                content="Native and near-native French speakers with teaching certification. Cultural immersion approach to second language acquisition and international communication skills."
                icon={<span className="text-royal-purple-600 text-xl">🇫🇷</span>}
              />
              <ContentCard
                variant="compact"
                title="Creative Arts Faculty"
                content="Professional artists and musicians with educational training. Expertise in visual arts, music theory, performance, and creative expression development."
                icon={<span className="text-royal-purple-600 text-xl">🎨</span>}
              />
              <ContentCard
                variant="compact"
                title="Physical Education & Sports"
                content="Certified physical education teachers and sports coaches. Focus on fitness, teamwork, sportsmanship, and healthy lifestyle development."
                icon={<span className="text-royal-purple-600 text-xl">⚽</span>}
              />
              <ContentCard
                variant="compact"
                title="Early Years Specialists"
                content="Early childhood education experts with EYFS training. Child development knowledge and age-appropriate pedagogical approaches for young learners."
                icon={<span className="text-royal-purple-600 text-xl">👶</span>}
              />
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Teacher Qualifications & Standards</h3>
          <div className="grid md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎓</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Degree Requirements</h4>
              <p className="text-sm text-gray-600">Minimum Bachelor's degree in subject area with many holding Master's degrees</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📋</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Teaching Certification</h4>
              <p className="text-sm text-gray-600">Professional teaching licenses and specialized curriculum training</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🌍</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">International Experience</h4>
              <p className="text-sm text-gray-600">Diverse backgrounds with experience in various educational systems</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">💡</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Continuous Learning</h4>
              <p className="text-sm text-gray-600">Ongoing professional development and training in modern teaching methods</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Teaching Philosophy */}
      <Section background="purple">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Our <span className="text-gradient">Teaching Philosophy</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Student-centered approach focused on individual growth, critical thinking, and holistic development
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Pedagogical Approach</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">👥</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Collaborative Learning</h4>
                  <p className="text-gray-600">Group projects, peer learning, and team-based activities that develop communication and social skills.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎯</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Personalized Instruction</h4>
                  <p className="text-gray-600">Adaptive teaching methods that accommodate different learning styles, paces, and individual student needs.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">❓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Inquiry-Based Learning</h4>
                  <p className="text-gray-600">Encouraging curiosity, critical thinking, and independent research to develop problem-solving abilities.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Character Development</h3>
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">💪</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Moral Values</h4>
                  <p className="text-gray-600">Integration of ethical principles, integrity, and social responsibility throughout all learning experiences.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🌱</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Growth Mindset</h4>
                  <p className="text-gray-600">Fostering resilience, perseverance, and the understanding that abilities can be developed through dedication.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🌍</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Global Citizenship</h4>
                  <p className="text-gray-600">Cultural awareness, respect for diversity, and understanding of global interconnectedness and responsibility.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Professional Development */}
      <Section background="gray">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Continuous Professional Development
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our commitment to educational excellence includes ongoing investment in teacher training, 
              professional growth, and staying current with best practices in international education.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">📖</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Regular Training Workshops</h4>
                  <p className="text-gray-600">Monthly workshops on new teaching methodologies, technology integration, and subject-specific skills.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🤝</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Peer Collaboration</h4>
                  <p className="text-gray-600">Collaborative planning sessions, lesson sharing, and mentorship programs between experienced and new teachers.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎖️</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Certification Support</h4>
                  <p className="text-gray-600">Financial and time support for teachers pursuing advanced degrees and specialized educational certifications.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Professional Learning Initiatives</h3>
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Cambridge Training Programs</h4>
                <p className="text-sm text-gray-600">Regular participation in Cambridge International certification and curriculum development workshops</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Educational Technology</h4>
                <p className="text-sm text-gray-600">Training in digital tools, online learning platforms, and interactive teaching technologies</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Assessment & Evaluation</h4>
                <p className="text-sm text-gray-600">Professional development in modern assessment methods and data-driven instruction techniques</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Child Psychology & Development</h4>
                <p className="text-sm text-gray-600">Understanding developmental stages, learning differences, and effective communication with students</p>
              </div>
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3">Annual Professional Learning Goals</h4>
              <p className="text-gray-600 text-sm">
                Each teacher sets individual professional development goals aligned with school objectives, 
                participating in at least 40 hours of structured professional learning annually.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Support Staff */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Essential <span className="text-gradient">Support Staff</span>
          </h2>
          <p className="text-xl text-gray-600">
            Dedicated professionals ensuring smooth operations and comprehensive student support
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <ContentCard
            title="Student Counselor"
            content="Licensed guidance counselor providing academic advisement, personal development support, and career guidance for students at all levels."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z" />
              </svg>
            }
          />
          <ContentCard
            title="School Nurse"
            content="Qualified healthcare professional managing student health needs, first aid services, and health education programs within the school clinic."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            }
          />
          <ContentCard
            title="IT Support Specialist"
            content="Technology coordinator maintaining computer systems, network infrastructure, and providing technical support for digital learning initiatives."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.42 15.17L17.25 21A2.652 2.652 0 0021 17.25l-5.877-5.877M11.42 15.17l2.496-3.03c.317-.384.74-.626 1.208-.766M11.42 15.17l-4.655 5.653a2.548 2.548 0 11-3.586-3.586l6.837-5.63m5.108-.233c.55-.164 1.163-.188 1.743-.14a4.5 4.5 0 004.486-6.336l-3.276 3.277a3.004 3.004 0 01-2.25-2.25l3.276-3.276a4.5 4.5 0 00-6.336 4.486c.091 1.076-.071 2.264-.904 2.95l-.102.085m-1.745 1.437L5.909 7.5H4.5L2.25 3.75l1.5-1.5L7.5 4.5v1.409l4.26 4.26m-1.745 1.437l1.745-1.437m6.615 8.206L15.75 15.75M4.867 19.125h.008v.008h-.008v-.008z" />
              </svg>
            }
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Administrative Support</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Registrar for student records and academic documentation</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Finance officer for fee management and financial services</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Administrative assistants for daily operations support</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Parent liaison coordinators for communication</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Admissions coordinator for prospective families</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Operations & Facilities</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Facility managers ensuring campus maintenance and safety</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Security personnel providing campus safety and access control</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Custodial staff maintaining clean and hygienic environment</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Food service coordinator managing cafeteria operations</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Transportation coordinators for school bus services</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Meet Our Dedicated Team
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Experience the difference that passionate, qualified educators make in your child's learning journey. 
            We're committed to nurturing every student's potential and celebrating their achievements.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Start Application Process
            </a>
            <a href="/contact" className="btn-outline text-lg px-8 py-4">
              Schedule a Meeting
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}