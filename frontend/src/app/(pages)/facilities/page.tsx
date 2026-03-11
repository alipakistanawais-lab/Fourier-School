import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';

export default function FacilitiesPage() {
  return (
    <Layout>
      <PageHeader 
        title="World-Class Facilities" 
        subtitle="State-of-the-art infrastructure designed to create an exceptional learning environment for the 21st-century student"
        backgroundImage="/images/IMG-20250731-WA0023.jpg"
      />

      {/* Facilities Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Campus <span className="text-gradient">Excellence</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            Our purpose-built campus in Akure combines modern architecture with functional design, 
            creating spaces that inspire learning, creativity, and personal growth.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Hi-Tech Computer Laboratory"
            content="Ultra-modern computing facility with the latest hardware and software, providing students with hands-on experience in programming, digital literacy, and advanced technology skills."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 17.25v1.007a3 3 0 01-.879 2.122L7.5 21h9l-.621-.621A3 3 0 0115 18.257V17.25m6-12V15a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 15V5.25m18 0A2.25 2.25 0 0018.75 3H5.25A2.25 2.25 0 003 5.25m18 0V12a2.25 2.25 0 01-2.25 2.25H5.25A2.25 2.25 0 013 12V5.25" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Smart Interactive Classrooms"
            content="All classrooms equipped with smart boards, projectors, and audio-visual systems to enhance teaching and learning through interactive digital content and multimedia presentations."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3.375 19.5h17.25m-17.25 0a1.125 1.125 0 01-1.125-1.125M3.375 19.5h1.5C5.496 19.5 6 18.996 6 18.375m-2.625 1.125a1.125 1.125 0 001.125 1.125h17.25a1.125 1.125 0 001.125-1.125M3.375 19.5a1.125 1.125 0 01-1.125-1.125M6 18.375a1.125 1.125 0 011.125-1.125h9.75a1.125 1.125 0 011.125 1.125M18 18.375a1.125 1.125 0 011.125 1.125m1.125-1.125a1.125 1.125 0 01-1.125 1.125m-12 1.125h4.5m-4.5 0a1.125 1.125 0 001.125 1.125M9 16.125v1.25a1.125 1.125 0 001.125 1.125" />
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Science Laboratory Complex"
            content="Fully equipped laboratories for Biology, Chemistry, and Physics with modern equipment enabling hands-on experimentation and practical learning experiences."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 3.104v5.714a2.25 2.25 0 01-.659 1.591L5 14.5M9.75 3.104c-.251.023-.501.05-.75.082m.75-.082a24.301 24.301 0 014.5 0m0 0v5.714c0 .597.237 1.169.659 1.591L19.8 15.3M14.25 3.104c.251.023.501.05.75.082M19.8 15.3l-1.57.393A9.065 9.065 0 0112 15a9.065 9.065 0 00-6.23-.693L5 14.5m14.8.8l1.402 1.402c1.232 1.232.65 3.318-1.067 3.611A48.309 48.309 0 0112 21c-2.773 0-5.491-.235-8.135-.687-1.718-.293-2.3-2.379-1.067-3.61L5 14.5" />
              </svg>
            }
          />
        </div>
      </Section>

      {/* Academic Facilities */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Academic Infrastructure
          </h2>
          <p className="text-xl text-gray-600">
            Purpose-built spaces designed to foster academic excellence and intellectual curiosity
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Learning Spaces</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Modern Classroom Complex"
                content="Spacious, well-ventilated classrooms with natural lighting, ergonomic furniture, and flexible seating arrangements to accommodate different learning styles and group activities."
                icon={<span className="text-royal-purple-600 text-xl">🏫</span>}
              />
              <ContentCard
                variant="compact"
                title="Resource Center & Library"
                content="Extensive collection of books, digital resources, and quiet study areas with comfortable reading spaces, research facilities, and computer access for academic projects."
                icon={<span className="text-royal-purple-600 text-xl">📚</span>}
              />
              <ContentCard
                variant="compact"
                title="Multi-Purpose Hall"
                content="Large assembly hall for school events, presentations, performances, and community gatherings with professional sound system and stage lighting."
                icon={<span className="text-royal-purple-600 text-xl">🎭</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Technology Integration</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Smart Board Technology"
                content="Interactive whiteboards in every classroom enabling dynamic lessons with multimedia content, real-time collaboration, and engaging educational applications."
                icon={<span className="text-royal-purple-600 text-xl">📱</span>}
              />
              <ContentCard
                variant="compact"
                title="Audio-Visual Systems"
                content="Professional projectors, sound systems, and presentation equipment ensuring clear visibility and excellent audio quality for enhanced learning experiences."
                icon={<span className="text-royal-purple-600 text-xl">📽️</span>}
              />
              <ContentCard
                variant="compact"
                title="High-Speed Internet"
                content="Reliable fiber optic internet connectivity throughout the campus providing seamless access to online educational resources and digital learning platforms."
                icon={<span className="text-royal-purple-600 text-xl">🌐</span>}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Specialized Laboratories */}
      <Section background="purple">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Specialized Learning Labs
          </h2>
          <p className="text-xl text-gray-600">
            State-of-the-art facilities for hands-on exploration and discovery
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Computer Laboratory</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">💻</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-4">Hi-Tech Computing Facility</h4>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Latest desktop computers with high-speed processors</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Programming software for coding education</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Educational applications and digital tools</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Individual workstations with ergonomic setup</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Network infrastructure for collaborative projects</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Science Laboratory</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🔬</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-4">Modern Research Facility</h4>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Advanced microscopes and measurement tools</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Chemistry apparatus and safety equipment</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Physics equipment for experimentation</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Biology specimens and research materials</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Safety protocols and ventilation systems</span>
                </li>
              </ul>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">Music Laboratory</h3>
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <div className="text-center mb-6">
                <div className="w-20 h-20 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="text-3xl">🎵</span>
                </div>
                <h4 className="font-semibold text-gray-800 mb-4">Professional Music Studio</h4>
              </div>
              <ul className="space-y-3 text-gray-600">
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Digital pianos and keyboard instruments</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Recording equipment for music production</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Traditional and contemporary instruments</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Acoustic treatment for optimal sound quality</span>
                </li>
                <li className="flex items-start space-x-2">
                  <div className="w-2 h-2 bg-royal-purple-500 rounded-full mt-2"></div>
                  <span>Performance space for concerts and recitals</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </Section>

      {/* Sports & Recreation */}
      <Section background="gray">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Sports & Recreation Facilities
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              Our comprehensive sports facilities promote physical fitness, teamwork, and healthy competition 
              while providing students with opportunities to develop athletic skills and sportsmanship.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">⚽</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Multi-Purpose Sports Field</h4>
                  <p className="text-gray-600">Large outdoor field for football, athletics, and various team sports with proper drainage and maintenance.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🏀</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Basketball Court</h4>
                  <p className="text-gray-600">Standard-size court with professional hoops and markings for competitive games and practice sessions.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🏓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Indoor Games Area</h4>
                  <p className="text-gray-600">Dedicated space for table tennis, chess, and other indoor recreational activities and competitions.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Sports Equipment & Programs</h3>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Football Program</h4>
                <p className="text-sm text-gray-600">Training equipment and competitive teams for all age groups</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Athletics Track</h4>
                <p className="text-sm text-gray-600">Running, jumping, and throwing events facilities</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Team Sports</h4>
                <p className="text-sm text-gray-600">Equipment for volleyball, badminton, and handball</p>
              </div>
              <div className="bg-white p-4 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Fitness Training</h4>
                <p className="text-sm text-gray-600">Basic exercise equipment and health education</p>
              </div>
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3">Inter-House Sports Competition</h4>
              <p className="text-gray-600 text-sm">
                Annual sports day featuring competitive events across all year groups, promoting school spirit, 
                healthy competition, and athletic achievement recognition.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Support Facilities */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Support & <span className="text-gradient">Welfare Facilities</span>
          </h2>
          <p className="text-xl text-gray-600">
            Comprehensive support systems ensuring student comfort, safety, and well-being
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <ContentCard
            title="School Clinic"
            content="On-site medical facility with qualified healthcare personnel providing first aid, health monitoring, and basic medical care for students and staff."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
              </svg>
            }
          />
          <ContentCard
            title="Cafeteria & Kitchen"
            content="Modern dining facility serving nutritious, balanced meals with hygienic food preparation areas and comfortable seating for students and staff."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8.25v-1.5m0 1.5c-1.355 0-2.697.056-4.024.166C6.845 8.51 6 9.473 6 10.608v2.513m6-4.87c1.355 0 2.697.055 4.024.165C17.155 8.51 18 9.473 18 10.608v2.513m-3-4.87v-1.5m-6 1.5v-1.5m12 9.75l-1.5.75a3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0 3.354 3.354 0 00-3 0 3.354 3.354 0 01-3 0L3 16.5m15-3.75L12 15l-6-2.25m15-3.75L12 12l-6-2.25m15-3.75L12 9L6 6.75" />
              </svg>
            }
          />
          <ContentCard
            title="Transportation Service"
            content="Safe and reliable school bus services covering various routes in Akure with professional drivers and route supervisors ensuring student safety."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 01-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m6.75 4.5v.375a1.125 1.125 0 01-1.125 1.125H3.375a1.125 1.125 0 01-1.125-1.125v-.375m6.75 0V12a2.25 2.25 0 012.25-2.25h5.25A2.25 2.25 0 0120.25 12v6.75a1.125 1.125 0 01-1.125 1.125H16.5a1.125 1.125 0 01-1.125-1.125v-.375M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            }
          />
        </div>

        <div className="grid lg:grid-cols-2 gap-12">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Administrative Offices</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Principal's Office with reception area</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Administrative offices for academic coordination</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Accounts and finance department</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Student records and examination office</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Teachers' staff room and preparation areas</span>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Security & Safety Features</h3>
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">24/7 security personnel and perimeter fencing</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">CCTV monitoring system throughout campus</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Fire safety equipment and emergency exits</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Controlled access gates and visitor management</span>
              </div>
              <div className="flex items-center space-x-3">
                <div className="w-2 h-2 bg-royal-purple-500 rounded-full"></div>
                <span className="text-gray-600">Emergency response procedures and training</span>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Campus Environment */}
      <Section background="yellow">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Beautiful Campus Environment
            </h2>
            <p className="text-xl text-gray-600">
              Thoughtfully designed spaces that create a conducive atmosphere for learning and growth
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Green Spaces & Gardens</h3>
              <p className="text-gray-600 mb-6">
                Landscaped grounds with native plants, trees, and gardens providing a serene learning 
                environment while teaching students about environmental stewardship and nature appreciation.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🌳</span>
                  <span>Mature trees providing natural shade and beauty</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🌸</span>
                  <span>Flower gardens and decorative plants</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🌿</span>
                  <span>Outdoor learning spaces and quiet areas</span>
                </li>
              </ul>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Infrastructure Excellence</h3>
              <p className="text-gray-600 mb-6">
                Modern architectural design with practical functionality, ensuring all facilities 
                meet international standards for safety, accessibility, and educational effectiveness.
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🏗️</span>
                  <span>Contemporary building design with proper ventilation</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">💡</span>
                  <span>Energy-efficient lighting and electrical systems</span>
                </li>
                <li className="flex items-start space-x-2">
                  <span className="text-school-yellow-500 mt-1">🚰</span>
                  <span>Clean water supply and sanitation facilities</span>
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
            Experience Our Outstanding Facilities
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Visit our campus to see firsthand how our world-class facilities create an exceptional 
            learning environment that prepares students for future success.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Schedule a Campus Tour
            </a>
            <a href="/contact" className="btn-outline text-lg px-8 py-4">
              Contact Admissions
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}