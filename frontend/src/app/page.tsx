import Image from 'next/image';
import Link from 'next/link';
import Layout from '@/components/layout/Layout';
import HomeVideoShowcase from '@/components/sections/HomeVideoShowcase';

const homepageMoments = [
  {
    title: 'Inspiring Classrooms',
    description: 'Bright, engaging spaces where curiosity, confidence, and creativity grow every day.',
    image: '/images/2.jpg',
    accent: 'from-royal-purple-600/80 to-royal-purple-900/30'
  },
  {
    title: 'Student Community',
    description: 'A vibrant school environment that encourages collaboration, belonging, and leadership.',
    image: '/images/3.jpg',
    accent: 'from-school-yellow-500/75 to-royal-purple-700/25'
  },
  {
    title: 'Beautiful Campus Life',
    description: 'Modern surroundings designed to make learning feel joyful, memorable, and future-ready.',
    image: '/images/4.jpg',
    accent: 'from-royal-purple-500/75 to-black/30'
  }
];

export default function HomePage() {
  return (
    <Layout>
      {/* Modern Hero Section with Image Background */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background Image */}
        <div
          className="absolute inset-0 w-full h-full z-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: "url('/images/homepage-hero-modern.jpg')" }}
        >
          <div className="absolute inset-0 bg-gradient-to-br from-black/65 via-black/50 to-royal-purple-900/45"></div>
        </div>

        {/* Hero Content */}
        <div className="hero-content section-padding relative z-10">
          <div className="max-w-6xl mx-auto text-center animate-fade-in">
            <div className="inline-flex flex-wrap justify-center gap-2 sm:gap-3 mb-5 sm:mb-6 animate-slide-up">
              <span className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-white/15 text-white text-xs sm:text-sm font-semibold border border-white/25 backdrop-blur-md">
                Since 2016
              </span>
              <span className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-royal-purple-500/35 text-white text-xs sm:text-sm font-semibold border border-royal-purple-200/35 backdrop-blur-md">
                Cambridge + Nigerian Curriculum
              </span>
              <span className="px-3 py-1.5 sm:px-4 sm:py-2 rounded-full bg-school-yellow-400/25 text-white text-xs sm:text-sm font-semibold border border-school-yellow-200/35 backdrop-blur-md">
                Admissions Open
              </span>
            </div>

            <div className="rounded-2xl sm:rounded-3xl border border-white/20 bg-black/20 backdrop-blur-md px-4 sm:px-6 md:px-12 py-8 sm:py-10 md:py-14 shadow-2xl">
              <h1 className="text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-black leading-tight text-white mb-5 sm:mb-6 animate-slide-up">
                Welcome to
                <span className="block text-gradient-yellow mt-2">
                  Fourier International School
                </span>
              </h1>
              <p className="subheading-responsive text-white/95 mb-5 sm:mb-6 animate-slide-up-delayed max-w-4xl mx-auto">
                Preparing Global Citizens for Tomorrow&apos;s World
              </p>
              <p className="text-base sm:text-lg md:text-xl text-white/90 mb-8 sm:mb-10 animate-fade-in-delayed max-w-3xl mx-auto">
                Located in Grace Garden City, Akure, Ondo State, Nigeria.
                Providing world-class education from ages 1-16 with international curricula and Nigerian values.
              </p>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-5 justify-center animate-scale-in">
                <Link href="/admissions" className="btn-secondary glow-yellow">
                  Start Your Journey
                </Link>
                <Link href="/overview" className="btn-outline">
                  Discover Our Story
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-6 sm:mt-8 animate-fade-in-delayed">
              <div className="rounded-xl sm:rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-3 sm:p-4">
                <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">300+</p>
                <p className="text-xs md:text-sm text-white/80">Students</p>
              </div>
              <div className="rounded-xl sm:rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-3 sm:p-4">
                <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">25</p>
                <p className="text-xs md:text-sm text-white/80">Expert Teachers</p>
              </div>
              <div className="rounded-xl sm:rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-3 sm:p-4">
                <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">15:1</p>
                <p className="text-xs md:text-sm text-white/80">Teacher Ratio</p>
              </div>
              <div className="rounded-xl sm:rounded-2xl border border-white/20 bg-white/10 backdrop-blur-md p-3 sm:p-4">
                <p className="text-xl sm:text-2xl md:text-3xl font-extrabold text-white">10+</p>
                <p className="text-xs md:text-sm text-white/80">Years Excellence</p>
              </div>
            </div>
          </div>

          {/* Scroll Indicator */}
          <div className="hidden sm:block absolute bottom-8 left-1/2 transform -translate-x-1/2 animate-bounce-slow">
            <div className="scroll-indicator w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
              <div className="w-1 h-3 bg-white/70 rounded-full mt-2 animate-pulse"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Campus Moments Showcase */}
      <section className="section-padding bg-gradient-to-br from-white via-royal-purple-50/40 to-school-yellow-50/30 relative overflow-hidden">
        <div className="absolute top-10 left-10 w-48 h-48 bg-royal-purple-200/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-10 right-10 w-64 h-64 bg-school-yellow-200/25 rounded-full blur-3xl"></div>

        <div className="container relative z-10">
          <div className="text-center mb-14 fade-in-on-scroll">
            <span className="inline-flex items-center rounded-full border border-royal-purple-200 bg-white/80 px-4 py-2 text-sm font-semibold text-royal-purple-700 shadow-sm backdrop-blur-sm">
              Campus Moments
            </span>
            <h2 className="heading-secondary text-gray-800 mt-5 mb-5">
              See the <span className="text-gradient">Energy of Fourier</span>
            </h2>
            <p className="text-lg md:text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              A modern glimpse into our classrooms, student community, and welcoming campus atmosphere.
            </p>
          </div>

          <div className="grid lg:grid-cols-12 gap-6 lg:gap-8 items-stretch">
            <div className="lg:col-span-7 group relative min-h-[420px] rounded-[2rem] overflow-hidden shadow-2xl shadow-royal-purple-200/30 border border-white/60 animate-float">
              <Image
                src={homepageMoments[0].image}
                alt={homepageMoments[0].title}
                fill
                priority={false}
                className="object-cover transition-transform duration-700 group-hover:scale-110"
              />
              <div className={`absolute inset-0 bg-gradient-to-t ${homepageMoments[0].accent} via-black/10 to-transparent`} />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8 text-white">
                <div className="glass-effect rounded-3xl p-5 sm:p-6 bg-black/20 border-white/15 max-w-xl">
                  <p className="text-sm uppercase tracking-[0.25em] text-white/75 mb-3">Featured Experience</p>
                  <h3 className="text-2xl sm:text-3xl font-bold text-white mb-3">{homepageMoments[0].title}</h3>
                  <p className="text-white/90 leading-relaxed">{homepageMoments[0].description}</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 grid sm:grid-cols-2 lg:grid-cols-1 gap-6 lg:gap-8">
              {homepageMoments.slice(1).map((moment, index) => (
                <div
                  key={moment.title}
                  className="group relative min-h-[250px] rounded-[1.75rem] overflow-hidden shadow-xl shadow-royal-purple-100/40 border border-white/70 hover:-translate-y-2 transition-all duration-500"
                  style={{ animation: `float 6s ease-in-out ${index === 0 ? '0.6s' : '1.2s'} infinite` }}
                >
                  <Image
                    src={moment.image}
                    alt={moment.title}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-110"
                  />
                  <div className={`absolute inset-0 bg-gradient-to-t ${moment.accent} via-black/10 to-transparent`} />
                  <div className="absolute inset-x-0 bottom-0 p-5 text-white">
                    <div className="rounded-2xl bg-black/20 backdrop-blur-md border border-white/10 p-4">
                      <h3 className="text-xl font-bold text-white mb-2">{moment.title}</h3>
                      <p className="text-sm text-white/85 leading-relaxed">{moment.description}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Modern School Highlights Video Section */}
      <section className="section-padding bg-gradient-to-br from-gray-50 to-white relative">
        {/* Background decoration */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-royal-purple-100/30 to-school-yellow-100/30 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-gradient-to-tr from-school-yellow-100/20 to-royal-purple-100/20 rounded-full blur-3xl"></div>
        
        <div className="container relative z-10">
          <div className="text-center mb-20 fade-in-on-scroll">
            <h2 className="heading-secondary text-gray-800 mb-6">
              Experience Our 
              <span className="text-gradient">Learning Environment</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              See our students thriving in a world-class educational setting designed for excellence and innovation
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            {/* Video Showcase */}
            <HomeVideoShowcase />

            {/* Content */}
            <div className="slide-in-right">
              <h3 className="heading-secondary text-gray-800 mb-8">
                Where Learning Comes Alive
              </h3>
              
              <div className="space-y-6">
                <div className="card-feature group cursor-pointer hover:scale-105">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-royal-purple-500/25">
                      <span className="text-white text-xl">🎬</span>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800 mb-2">Interactive Learning</h4>
                      <p className="text-gray-600 leading-relaxed">Students engaged in hands-on activities, group projects, and collaborative learning experiences that bring knowledge to life.</p>
                    </div>
                  </div>
                </div>
                
                <div className="card-feature group cursor-pointer hover:scale-105">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-school-yellow-400 to-school-yellow-500 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-school-yellow-400/25">
                      <span className="text-white text-xl">🏫</span>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800 mb-2">Modern Facilities</h4>
                      <p className="text-gray-600 leading-relaxed">State-of-the-art classrooms, laboratories, and learning spaces designed for 21st-century education excellence.</p>
                    </div>
                  </div>
                </div>
                
                <div className="card-feature group cursor-pointer hover:scale-105">
                  <div className="flex items-start space-x-4">
                    <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-royal-purple-500/25">
                      <span className="text-white text-xl">👥</span>
                    </div>
                    <div>
                      <h4 className="text-xl font-bold text-gray-800 mb-2">Supportive Community</h4>
                      <p className="text-gray-600 leading-relaxed">A nurturing environment where every student is valued, supported, and encouraged to reach their full potential.</p>
                    </div>
                  </div>
                </div>
              </div>
              
              <div className="mt-10">
                <Link href="/facilities" className="btn-primary glow-purple">
                  Explore Our Campus
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Modern Key Features */}
      <section className="section-padding bg-gradient-to-br from-royal-purple-50 to-white relative overflow-hidden">
        {/* Background decoration */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-royal-purple-400/10 to-school-yellow-400/10 rounded-full blur-3xl"></div>
        
        <div className="container relative z-10">
          <div className="text-center mb-20 fade-in-on-scroll">
            <h2 className="heading-secondary text-gray-800 mb-6">
              Why Choose 
              <span className="text-gradient">Fourier International School?</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Excellence in education with modern facilities, experienced faculty, and proven results
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="card-feature group text-center floating-card hover:scale-105">
              <div className="w-20 h-20 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-royal-purple-500/25 group-hover:shadow-2xl group-hover:shadow-royal-purple-500/40 transition-all duration-500">
                <span className="text-3xl">🎓</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Academic Excellence</h3>
              <p className="text-gray-600 leading-relaxed">
                British EYFS, Cambridge Primary, IGCSE, and A-Level programs for global competitiveness and future success
              </p>
            </div>
            
            <div className="card-feature group text-center floating-card hover:scale-105" style={{animationDelay: '0.1s'}}>
              <div className="w-20 h-20 bg-gradient-to-br from-school-yellow-400 to-school-yellow-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-school-yellow-400/25 group-hover:shadow-2xl group-hover:shadow-school-yellow-400/40 transition-all duration-500">
                <span className="text-3xl">🏫</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Modern Facilities</h3>
              <p className="text-gray-600 leading-relaxed">
                Hi-tech labs, smart boards, science labs, music rooms, and spacious classrooms equipped for 21st-century learning
              </p>
            </div>
            
            <div className="card-feature group text-center floating-card hover:scale-105" style={{animationDelay: '0.2s'}}>
              <div className="w-20 h-20 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-royal-purple-500/25 group-hover:shadow-2xl group-hover:shadow-royal-purple-500/40 transition-all duration-500">
                <span className="text-3xl">👨‍🏫</span>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Expert Faculty</h3>
              <p className="text-gray-600 leading-relaxed">
                Qualified teachers with average 12 years experience and continuous professional development programs
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Modern School Stats */}
      <section className="section-padding hero-gradient relative overflow-hidden">
        {/* Animated background elements */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-white/5 rounded-full blur-3xl animate-float"></div>
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-school-yellow-400/10 rounded-full blur-3xl" style={{animation: 'float 8s ease-in-out infinite reverse'}}></div>
        
        <div className="container relative z-10">
          <div className="text-center mb-20">
            <h2 className="heading-secondary text-white mb-6">
              Our <span className="text-gradient-yellow">Achievements</span>
            </h2>
            <p className="text-xl text-white/90 max-w-2xl mx-auto">
              Excellence in numbers since 2016 - building futures, one student at a time
            </p>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            <div className="text-center group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="glass-effect rounded-2xl p-6 mb-4 group-hover:bg-white/20">
                <div className="text-5xl md:text-6xl font-bold mb-3 text-white animate-pulse-glow">300+</div>
                <div className="text-white/80 font-medium text-lg">Students Enrolled</div>
              </div>
            </div>
            
            <div className="text-center group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="glass-effect rounded-2xl p-6 mb-4 group-hover:bg-white/20">
                <div className="text-5xl md:text-6xl font-bold mb-3 text-white animate-pulse-glow">25</div>
                <div className="text-white/80 font-medium text-lg">Expert Teachers</div>
              </div>
            </div>
            
            <div className="text-center group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="glass-effect rounded-2xl p-6 mb-4 group-hover:bg-white/20">
                <div className="text-5xl md:text-6xl font-bold mb-3 text-white animate-pulse-glow">15:1</div>
                <div className="text-white/80 font-medium text-lg">Student-Teacher Ratio</div>
              </div>
            </div>
            
            <div className="text-center group cursor-pointer hover:scale-110 transition-transform duration-300">
              <div className="glass-effect rounded-2xl p-6 mb-4 group-hover:bg-white/20">
                <div className="text-5xl md:text-6xl font-bold mb-3 text-white animate-pulse-glow">10+</div>
                <div className="text-white/80 font-medium text-lg">Years Excellence</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Explore More Pages */}
      <section className="section-padding bg-white relative">
        <div className="container relative z-10">
          <div className="text-center mb-12 fade-in-on-scroll">
            <h2 className="heading-secondary text-gray-800 mb-4">
              Explore More
            </h2>
            <p className="text-lg text-gray-600 max-w-3xl mx-auto">
              Stay informed and connected through our latest updates, resources, and community pages.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            <Link href="/help-support" className="card-feature hover:scale-105 transition-transform duration-300 sm:col-span-2 lg:col-span-2">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Help & Support</h3>
              <p className="text-gray-600">Contact the right school team quickly for assistance.</p>
            </Link>
            <Link href="/faq" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">FAQ</h3>
              <p className="text-gray-600">Quick answers for common questions.</p>
            </Link>
            <Link href="/news" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">News</h3>
              <p className="text-gray-600">School updates and announcements.</p>
            </Link>
            <Link href="/events" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Events</h3>
              <p className="text-gray-600">Upcoming school and parent events.</p>
            </Link>
            <Link href="/gallery" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Gallery</h3>
              <p className="text-gray-600">Campus life and activity highlights.</p>
            </Link>
            <Link href="/careers" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Careers</h3>
              <p className="text-gray-600">Join our teaching and admin teams.</p>
            </Link>
            <Link href="/alumni-success" className="card-feature hover:scale-105 transition-transform duration-300">
              <h3 className="text-xl font-bold text-gray-800 mb-2">Alumni Success</h3>
              <p className="text-gray-600">Stories from our distinguished graduates.</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Modern Contact Information */}
      <section className="section-padding bg-gradient-to-br from-white to-gray-50 relative">
        {/* Background decoration */}
        <div className="absolute top-0 left-0 w-64 h-64 bg-gradient-to-br from-royal-purple-100/40 to-school-yellow-100/40 rounded-full blur-3xl"></div>
        
        <div className="container relative z-10">
          <div className="text-center mb-20 fade-in-on-scroll">
            <h2 className="heading-secondary text-gray-800 mb-6">
              Visit Our <span className="text-gradient">Campus</span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Experience our world-class facilities and meet our dedicated faculty in person
            </p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-10">
            <div className="card-feature text-center group hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-royal-purple-500/25 group-hover:shadow-2xl group-hover:shadow-royal-purple-500/40 transition-all duration-500">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 10.5a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25s-7.5-4.108-7.5-11.25a7.5 7.5 0 1115 0z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Our Location</h3>
              <p className="text-gray-600 leading-relaxed">
                Grace Garden City, Alagbaka<br />
                Akure, Ondo State, Nigeria
              </p>
              <p className="text-sm text-gray-500 mt-3">
                Interactive Map Coming Soon
              </p>
              <p className="text-sm text-gray-500">
                Use GPS coordinates: 7.2571° N, 5.2058° E
              </p>
              <a
                href="https://www.google.com/maps/search/?api=1&query=7.2571,5.2058"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-3 text-royal-purple-700 hover:text-royal-purple-800 font-semibold"
              >
                Search "Fourier International School, Akure" on Google Maps →
              </a>
            </div>
            
            <div className="card-feature text-center group hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-school-yellow-400 to-school-yellow-500 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-school-yellow-400/25 group-hover:shadow-2xl group-hover:shadow-school-yellow-400/40 transition-all duration-500">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 6.75c0 8.284 6.716 15 15 15h2.25a2.25 2.25 0 002.25-2.25v-1.372c0-.516-.351-.966-.852-1.091l-4.423-1.106c-.44-.11-.902.055-1.173.417l-.97 1.293c-.282.376-.769.542-1.21.38a12.035 12.035 0 01-7.143-7.143c-.162-.441.004-.928.38-1.21l1.293-.97c.363-.271.527-.734.417-1.173L6.963 3.102a1.125 1.125 0 00-1.091-.852H4.5A2.25 2.25 0 002.25 4.5v2.25z" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Call Us</h3>
              <p className="text-gray-600 leading-relaxed">
                <a href="tel:+2349035090858" className="hover:text-school-yellow-600 transition-colors">
                  +2349035090858
                </a>
              </p>
            </div>
            
            <div className="card-feature text-center group hover:scale-105">
              <div className="w-16 h-16 bg-gradient-to-br from-royal-purple-500 to-royal-purple-600 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-royal-purple-500/25 group-hover:shadow-2xl group-hover:shadow-royal-purple-500/40 transition-all duration-500">
                <svg className="h-8 w-8 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="2" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" />
                </svg>
              </div>
              <h3 className="text-2xl font-bold text-gray-800 mb-4">Email Us</h3>
              <p className="text-gray-600 leading-relaxed">
                <a href="mailto:admin@fourierschool.com" className="hover:text-royal-purple-600 transition-colors">
                  admin@fourierschool.com
                </a>
              </p>
            </div>
          </div>
          
          {/* Call-to-Action */}
          <div className="text-center mt-16">
            <Link href="/contact" className="btn-primary glow-purple">
              Schedule a Campus Visit
            </Link>
          </div>
        </div>
      </section>
    </Layout>
  );
}