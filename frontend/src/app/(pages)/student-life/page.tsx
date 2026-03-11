import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';
import StatCard from '@/components/ui/StatCard';

export default function StudentLifePage() {
  return (
    <Layout>
      <PageHeader 
        title="Vibrant Student Life" 
        subtitle="Beyond academics - discover a rich tapestry of experiences, friendships, and personal growth opportunities that make school life memorable and meaningful"
        backgroundImage="/images/IMG-20250731-WA0026.jpg"
      />

      {/* Student Life Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            A Thriving <span className="text-gradient">School Community</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            At Fourier International School, student life extends far beyond the classroom. 
            We foster a dynamic environment where students explore interests, develop talents, 
            build lasting friendships, and create memories that last a lifetime.
          </p>
        </div>

        <div className="grid lg:grid-cols-4 gap-6 mb-16">
          <StatCard value="15+" label="Extracurricular Activities" />
          <StatCard value="4" label="Sports Teams" />
          <StatCard value="6" label="Student Clubs" />
          <StatCard value="12+" label="Annual Events" />
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <ContentCard
            variant="featured"
            title="Academic Competitions"
            content="Regular participation in mathematics olympiads, science fairs, spelling bees, debate competitions, and academic challenges that foster intellectual growth and healthy competition."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.228a18.133 18.133 0 00-2.48-.546m-15.42 0a18.133 18.133 0 012.48-.546m15.42.546A18.145 18.145 0 0018.75 2.25c-2.291 0-4.545.16-6.75.47m0 0v1.516m0-1.516a18.133 18.133 0 00-2.48.546m2.48-.546a18.133 18.133 0 012.48.546m-2.48-.546v1.516m0 0a6.726 6.726 0 01-2.748-1.35m0 0a6.772 6.772 0 01-3.044-1.527M18.25 9.728v.926a6.772 6.772 0 01-3.044 1.527M18.25 9.728A6.726 6.726 0 0015.502 8.378m2.748 1.35c-.203.158-.415.304-.636.441m0 0a6.772 6.772 0 01-3.044 1.527"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Cultural Events & Celebrations"
            content="Rich calendar of cultural activities including Nigerian Independence Day, Children's Day, Christmas celebrations, graduation ceremonies, and international cultural appreciation events."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12c0 1.268-.63 2.39-1.593 3.068a3.745 3.745 0 01-1.043 3.296 3.745 3.745 0 01-3.296 1.043A3.745 3.745 0 0112 21c-1.268 0-2.39-.63-3.068-1.593a3.746 3.746 0 01-3.296-1.043 3.745 3.745 0 01-1.043-3.296A3.745 3.745 0 013 12c0-1.268.63-2.39 1.593-3.068a3.745 3.745 0 011.043-3.296 3.746 3.746 0 013.296-1.043A3.746 3.746 0 0112 3c1.268 0 2.39.63 3.068 1.593a3.746 3.746 0 013.296 1.043 3.746 3.746 0 011.043 3.296A3.745 3.745 0 0121 12z"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Leadership Development"
            content="Student government, prefect system, peer mentoring programs, and leadership workshops that develop responsibility, communication skills, and decision-making abilities."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/>
              </svg>
            }
          />
        </div>
      </Section>

      {/* Sports & Athletics */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Sports & Athletics Program
          </h2>
          <p className="text-xl text-gray-600">
            Building character, teamwork, and physical fitness through competitive and recreational sports
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Team Sports</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Football (Soccer)"
                content="Boys and girls teams competing in local school leagues with professional coaching. Regular training sessions focus on skills development, tactics, and sportsmanship."
                icon={<span className="text-royal-purple-600 text-xl">⚽</span>}
              />
              <ContentCard
                variant="compact"
                title="Basketball"
                content="Indoor basketball program with emphasis on teamwork, strategy, and athletic development. Participation in inter-school tournaments and friendship matches."
                icon={<span className="text-royal-purple-600 text-xl">🏀</span>}
              />
              <ContentCard
                variant="compact"
                title="Volleyball"
                content="Co-educational volleyball teams developing coordination, communication, and team dynamics through regular practice and competitive play."
                icon={<span className="text-royal-purple-600 text-xl">🏐</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Individual Sports & Activities</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Athletics Track & Field"
                content="Running, jumping, and throwing events preparing students for inter-school athletics competitions and developing personal fitness goals."
                icon={<span className="text-royal-purple-600 text-xl">🏃</span>}
              />
              <ContentCard
                variant="compact"
                title="Table Tennis"
                content="Indoor table tennis club with equipment and coaching for all skill levels, fostering hand-eye coordination and strategic thinking."
                icon={<span className="text-royal-purple-600 text-xl">🏓</span>}
              />
              <ContentCard
                variant="compact"
                title="Chess Club"
                content="Strategic thinking development through chess training, tournaments, and participation in regional scholastic chess competitions."
                icon={<span className="text-royal-purple-600 text-xl">♟️</span>}
              />
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Annual Sports Events</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🏆</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Inter-House Sports Day</h4>
              <p className="text-sm text-gray-600">Annual competition between school houses featuring track and field events</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Skills Development Camps</h4>
              <p className="text-sm text-gray-600">Holiday sports camps for intensive training and skill improvement</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🤝</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Friendly Matches</h4>
              <p className="text-sm text-gray-600">Regular games with other schools to build experience and school spirit</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Clubs & Societies */}
      <Section background="purple">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Clubs & Societies
          </h2>
          <p className="text-xl text-gray-600">
            Explore interests, develop talents, and connect with like-minded peers
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Academic Clubs</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <ul className="space-y-4 text-gray-600">
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🧪</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Science Club</h4>
                    <p className="text-sm">Experiments, science fair projects, and STEM activities</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">📊</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Mathematics Society</h4>
                    <p className="text-sm">Problem-solving challenges and math competitions</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🗣️</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Debate & Public Speaking</h4>
                    <p className="text-sm">Building confidence and communication skills</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">✍️</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Creative Writing Club</h4>
                    <p className="text-sm">Poetry, short stories, and literary expression</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Creative Arts</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <ul className="space-y-4 text-gray-600">
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🎵</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">School Choir</h4>
                    <p className="text-sm">Vocal training and performance opportunities</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🎭</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Drama Club</h4>
                    <p className="text-sm">Acting, script writing, and theatrical productions</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🎨</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Art Society</h4>
                    <p className="text-sm">Drawing, painting, and visual arts projects</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">📸</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Photography Club</h4>
                    <p className="text-sm">Digital photography and multimedia skills</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Special Interest Groups</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <ul className="space-y-4 text-gray-600">
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🌍</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Environmental Club</h4>
                    <p className="text-sm">Sustainability projects and environmental awareness</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">💻</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Computer Programming</h4>
                    <p className="text-sm">Coding challenges and software development</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">📰</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">School Newspaper</h4>
                    <p className="text-sm">Journalism, reporting, and media production</p>
                  </div>
                </li>
                <li className="flex items-start space-x-3">
                  <span className="text-royal-purple-600 text-xl">🤝</span>
                  <div>
                    <h4 className="font-semibold text-gray-800">Community Service</h4>
                    <p className="text-sm">Volunteer activities and social responsibility projects</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* School Events & Traditions */}
      <Section background="gray">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Annual Events & Traditions
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our calendar is filled with exciting events and meaningful traditions that 
              create lasting memories and strengthen our school community bonds. From academic 
              celebrations to cultural festivals, every event is designed to enrich student life.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Graduation & Awards Ceremony</h4>
                  <p className="text-gray-600">Annual celebration of student achievements with academic awards, recognition, and milestone celebrations.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎨</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Arts & Culture Festival</h4>
                  <p className="text-gray-600">Showcase of student talents in music, drama, visual arts, and cultural performances highlighting Nigerian heritage.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🔬</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Annual Science Fair</h4>
                  <p className="text-gray-600">Student research projects, science experiments, and innovation displays promoting STEM education.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Signature School Events</h3>
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Founders' Day Celebration</h4>
                <p className="text-sm text-gray-600">Annual commemoration of school establishment with special assembly and community activities</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">International Cultural Day</h4>
                <p className="text-sm text-gray-600">Celebration of global diversity through food, music, dance, and traditional costumes</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Career Day</h4>
                <p className="text-sm text-gray-600">Guest speakers from various professions share career insights and inspire future aspirations</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Parent-Student Picnic</h4>
                <p className="text-sm text-gray-600">Annual family fun day strengthening school-home partnerships and community bonds</p>
              </div>
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3">Termly House Competition</h4>
              <p className="text-gray-600 text-sm">
                Students are divided into four houses, competing in academic, sports, and cultural 
                activities throughout the year, promoting teamwork and healthy competition.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Student Support & Well-being */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Student Support & <span className="text-gradient">Well-being</span>
          </h2>
          <p className="text-xl text-gray-600">
            Comprehensive support systems ensuring every student thrives academically, emotionally, and socially
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <ContentCard
            title="Peer Mentoring Program"
            content="Senior students guide younger peers through academic challenges, social adjustment, and school life navigation, fostering leadership and responsibility."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z"/>
              </svg>
            }
          />
          <ContentCard
            title="Guidance & Counseling"
            content="Professional counseling services supporting academic planning, personal development, college preparation, and addressing student concerns in a safe environment."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15.182 15.182a4.5 4.5 0 01-6.364 0M21 12a9 9 0 11-18 0 9 9 0 0118 0zM9.75 9.75c0 .414-.168.75-.375.75S9 10.164 9 9.75 9.168 9 9.375 9s.375.336.375.75zm-.375 0h.008v.015h-.008V9.75zm5.625 0c0 .414-.168.75-.375.75s-.375-.336-.375-.75.168-.75.375-.75.375.336.375.75zm-.375 0h.008v.015h-.008V9.75z"/>
              </svg>
            }
          />
          <ContentCard
            title="Character Development"
            content="Values-based education emphasizing integrity, responsibility, respect, and citizenship through daily interactions and structured character education programs."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
              </svg>
            }
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Academic Support Services</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Extra help sessions for challenging subjects</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Study skills workshops and time management training</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Homework assistance and supervised study time</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Preparation for external examinations and assessments</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">University and career guidance counseling</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Social & Emotional Support</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Anti-bullying initiatives and conflict resolution</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Friendship facilitation and social skills development</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Cultural integration support for international students</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Regular parent-teacher communication and updates</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Student wellness programs and health education</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Student Achievements */}
      <Section background="yellow">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Celebrating Student Achievements
            </h2>
            <p className="text-xl text-gray-600">
              Recognizing excellence in academics, character, leadership, and service
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Academic Excellence</h3>
              <p className="text-gray-600 mb-6">
                Regular recognition of outstanding academic performance, improvement, and dedication to learning 
                through awards, certificates, and special acknowledgments.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🏆</span>
                  <span>Subject-specific achievement awards each term</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">⭐</span>
                  <span>Most improved student recognition</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">📚</span>
                  <span>Honor roll for consistent high achievement</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Character & Leadership</h3>
              <p className="text-gray-600 mb-6">
                Acknowledging students who exemplify our core values, demonstrate leadership qualities, 
                and make positive contributions to the school community.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🌟</span>
                  <span>Character excellence awards for integrity and kindness</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">👑</span>
                  <span>Student leadership recognition and responsibilities</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">❤️</span>
                  <span>Community service appreciation certificates</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Join Our Vibrant School Community
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Discover how your child can thrive in our supportive, engaging environment where academic 
            excellence meets personal growth, creativity, and lifelong friendships.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Start Your Journey
            </a>
            <a href="/facilities" className="btn-outline text-lg px-8 py-4">
              Visit Our Campus
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}