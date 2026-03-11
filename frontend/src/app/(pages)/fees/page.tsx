import Layout from '@/components/layout/Layout';
import PageHeader from '@/components/ui/PageHeader';
import Section from '@/components/ui/Section';
import ContentCard from '@/components/ui/ContentCard';

export default function FeesPage() {
  return (
    <Layout>
      <PageHeader 
        title="Fees & Payment Information" 
        subtitle="Transparent, competitive pricing for world-class education with flexible payment options designed to support families"
        backgroundImage="/images/IMG-20260306-WA0062%20(1).jpg"
      />

      {/* Fees Overview */}
      <Section background="white">
        <div className="text-center mb-16">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Educational <span className="text-gradient">Investment</span>
          </h2>
          <p className="text-xl text-gray-600 max-w-4xl mx-auto">
            At Fourier International School, we believe quality education is an investment in your child's future. 
            Our fee structure is designed to be competitive while ensuring excellence in facilities, teaching, 
            and comprehensive educational programs.
          </p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 mb-16">
          <ContentCard
            variant="featured"
            title="Inclusive Fees Structure"
            content="Our comprehensive fees cover tuition, learning materials, technology access, extracurricular activities, and most educational resources needed for academic success."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v12m-3-2.818l.879.659c1.171.879 3.07.879 4.242 0 1.172-.879 1.172-2.303 0-3.182C13.536 12.219 12.768 12 12 12c-.725 0-1.45-.22-2.003-.659-1.106-.879-1.106-2.303 0-3.182s2.9-.879 4.006 0l.415.33M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Flexible Payment Plans"
            content="Multiple payment options including termly, bi-annual, and annual payments with discounts for advance payments and sibling enrollment benefits."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z"/>
              </svg>
            }
          />
          <ContentCard
            variant="featured"
            title="Scholarship Opportunities"
            content="Merit-based scholarships and need-based financial assistance programs available for qualifying students demonstrating academic excellence and potential."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.26 10.147a60.436 60.436 0 00-.491 6.347A48.627 48.627 0 0112 20.904a48.627 48.627 0 018.232-4.41 60.46 60.46 0 00-.491-6.347m-15.482 0a50.57 50.57 0 00-2.658-.813A59.905 59.905 0 0112 3.493a59.902 59.902 0 0110.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.697 50.697 0 0112 13.489a50.702 50.702 0 017.74-3.342M6.75 15a.75.75 0 100-1.5.75.75 0 000 1.5zm0 0v-3.675A55.378 55.378 0 0112 8.443m-7.007 11.55A5.981 5.981 0 006.75 15.75v-1.5"/>
              </svg>
            }
          />
        </div>
      </Section>

      {/* Fee Structure */}
      <Section background="yellow">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            2024/2025 Academic Year Fee Structure
          </h2>
          <p className="text-xl text-gray-600">
            Competitive fees for comprehensive international education in Nigeria
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          {/* Early Years */}
          <div className="bg-white rounded-xl p-8 shadow-lg border-t-4 border-royal-purple-500">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Early Years</h3>
              <p className="text-gray-600">Nursery & Pre-Primary (Ages 2-5)</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Registration Fee</span>
                <span className="font-semibold text-gray-800">₦50,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Development Levy</span>
                <span className="font-semibold text-gray-800">₦75,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Tuition (per term)</span>
                <span className="font-semibold text-gray-800">₦350,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Feeding (per term)</span>
                <span className="font-semibold text-gray-800">₦120,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b-2 border-royal-purple-200">
                <span className="text-gray-700">Books & Materials</span>
                <span className="font-semibold text-gray-800">₦35,000</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-lg font-bold text-gray-800">Total per Term</span>
                <span className="text-xl font-bold text-royal-purple-600">₦630,000</span>
              </div>
            </div>
            
            <div className="bg-royal-purple-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                <strong>Annual Total:</strong> ₦1,890,000 (includes all three terms)
              </p>
            </div>
          </div>

          {/* Lower Primary */}
          <div className="bg-white rounded-xl p-8 shadow-lg border-t-4 border-school-yellow-500">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Lower Primary</h3>
              <p className="text-gray-600">Primary 1-3 (Ages 6-8)</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Registration Fee</span>
                <span className="font-semibold text-gray-800">₦50,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Development Levy</span>
                <span className="font-semibold text-gray-800">₦75,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Tuition (per term)</span>
                <span className="font-semibold text-gray-800">₦400,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Feeding (per term)</span>
                <span className="font-semibold text-gray-800">₦130,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b-2 border-school-yellow-200">
                <span className="text-gray-700">Books & Materials</span>
                <span className="font-semibold text-gray-800">₦45,000</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-lg font-bold text-gray-800">Total per Term</span>
                <span className="text-xl font-bold text-school-yellow-600">₦700,000</span>
              </div>
            </div>
            
            <div className="bg-school-yellow-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                <strong>Annual Total:</strong> ₦2,100,000 (includes all three terms)
              </p>
            </div>
          </div>

          {/* Upper Primary */}
          <div className="bg-white rounded-xl p-8 shadow-lg border-t-4 border-green-500">
            <div className="text-center mb-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-2">Upper Primary</h3>
              <p className="text-gray-600">Primary 4-6 (Ages 9-11)</p>
            </div>
            
            <div className="space-y-4 mb-8">
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Registration Fee</span>
                <span className="font-semibold text-gray-800">₦50,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Development Levy</span>
                <span className="font-semibold text-gray-800">₦75,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Tuition (per term)</span>
                <span className="font-semibold text-gray-800">₦450,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-gray-200">
                <span className="text-gray-700">Feeding (per term)</span>
                <span className="font-semibold text-gray-800">₦140,000</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b-2 border-green-200">
                <span className="text-gray-700">Books & Materials</span>
                <span className="font-semibold text-gray-800">₦55,000</span>
              </div>
              <div className="flex justify-between items-center py-3">
                <span className="text-lg font-bold text-gray-800">Total per Term</span>
                <span className="text-xl font-bold text-green-600">₦770,000</span>
              </div>
            </div>
            
            <div className="bg-green-50 rounded-lg p-4">
              <p className="text-sm text-gray-600">
                <strong>Annual Total:</strong> ₦2,310,000 (includes all three terms)
              </p>
            </div>
          </div>
        </div>

        <div className="mt-12 bg-white rounded-xl p-8">
          <h3 className="text-2xl font-bold text-gray-800 mb-6 text-center">What's Included in Your Fees</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">📚</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Academic Excellence</h4>
              <p className="text-sm text-gray-600">Quality teaching, Cambridge curriculum, assessment tools, and academic support</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🏫</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Facilities & Technology</h4>
              <p className="text-sm text-gray-600">Hi-tech labs, smart boards, library access, sports facilities, and campus resources</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 bg-royal-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h4 className="font-semibold text-gray-800 mb-2">Holistic Development</h4>
              <p className="text-sm text-gray-600">Extracurricular activities, character education, leadership programs, and counseling</p>
            </div>
          </div>
        </div>
      </Section>

      {/* Payment Options */}
      <Section background="purple">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Flexible Payment Options
          </h2>
          <p className="text-xl text-gray-600">
            Choose from convenient payment plans designed to support families
          </p>
        </div>
        
        <div className="grid lg:grid-cols-2 gap-12 mb-16">
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Payment Methods</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Bank Transfer"
                content="Direct bank transfer to our designated school accounts. Secure and convenient for termly or annual payments with immediate confirmation."
                icon={<span className="text-royal-purple-600 text-xl">🏦</span>}
              />
              <ContentCard
                variant="compact"
                title="Online Payment Portal"
                content="Secure online payment system accepting debit cards, credit cards, and digital wallet payments with instant receipt generation."
                icon={<span className="text-royal-purple-600 text-xl">💳</span>}
              />
              <ContentCard
                variant="compact"
                title="Mobile Payment"
                content="Pay via mobile money platforms, USSD banking, and mobile banking apps for convenient fee payments anytime, anywhere."
                icon={<span className="text-royal-purple-600 text-xl">📱</span>}
              />
              <ContentCard
                variant="compact"
                title="Bank Deposit/Teller"
                content="Cash deposits at partner bank branches with teller assistance for parents who prefer traditional banking methods."
                icon={<span className="text-royal-purple-600 text-xl">🏧</span>}
              />
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Payment Plans</h3>
            <div className="space-y-6">
              <ContentCard
                variant="compact"
                title="Annual Payment"
                content="Full year payment with 5% discount. Includes all three terms plus registration and development fees with significant savings."
                icon={<span className="text-royal-purple-600 text-xl">📅</span>}
              />
              <ContentCard
                variant="compact"
                title="Bi-Annual Payment"
                content="Two payments per year with 2.5% discount. First payment covers registration and two terms, second payment covers final term."
                icon={<span className="text-royal-purple-600 text-xl">📊</span>}
              />
              <ContentCard
                variant="compact"
                title="Termly Payment"
                content="Standard payment option with fees due at the beginning of each term. No additional charges for termly payment schedule."
                icon={<span className="text-royal-purple-600 text-xl">⏰</span>}
              />
              <ContentCard
                variant="compact"
                title="Installment Plan"
                content="Special payment arrangements available for families facing financial challenges. Contact our finance office for consultation."
                icon={<span className="text-royal-purple-600 text-xl">🤝</span>}
              />
            </div>
          </div>
        </div>
      </Section>

      {/* Additional Fees & Policies */}
      <Section background="gray">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Additional Fees & Services
            </h2>
            <p className="text-gray-600 leading-relaxed mb-8">
              While our core fees are comprehensive, some specialized services are available 
              at additional cost to provide maximum flexibility and choice for families.
            </p>
            
            <div className="space-y-6">
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🚌</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">School Transport</h4>
                  <p className="text-gray-600">Bus services to various routes in Akure: ₦80,000 - ₦120,000 per term depending on distance.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🏠</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">After-School Care</h4>
                  <p className="text-gray-600">Extended supervision and homework assistance until 6:00 PM: ₦50,000 per term.</p>
                </div>
              </div>
              
              <div className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center flex-shrink-0">
                  <span className="text-white text-xl">🎓</span>
                </div>
                <div>
                  <h4 className="font-semibold text-gray-800 mb-2">Extra Lessons</h4>
                  <p className="text-gray-600">Intensive coaching for external exams and additional subjects: ₦30,000 - ₦60,000 per subject.</p>
                </div>
              </div>
            </div>
          </div>
          
          <div>
            <h3 className="text-2xl font-bold text-gray-800 mb-6">Fee Policies & Important Notes</h3>
            <div className="grid grid-cols-1 gap-6">
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Payment Deadlines</h4>
                <p className="text-sm text-gray-600">Fees are due two weeks before term commencement. Late payment attracts 5% penalty charge.</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Sibling Discount</h4>
                <p className="text-sm text-gray-600">5% discount on tuition fees for the second child, 10% for the third child from the same family.</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Withdrawal Policy</h4>
                <p className="text-sm text-gray-600">One term's written notice required for withdrawal. Registration and development fees are non-refundable.</p>
              </div>
              <div className="bg-white p-6 rounded-lg shadow-md">
                <h4 className="font-semibold text-gray-800 mb-2">Fee Adjustment</h4>
                <p className="text-sm text-gray-600">Annual fee review may result in moderate adjustments. Parents receive 60 days advance notice.</p>
              </div>
            </div>
            
            <div className="mt-6 bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-6">
              <h4 className="font-semibold text-gray-800 mb-3">Financial Assistance</h4>
              <p className="text-gray-600 text-sm">
                Need-based financial aid and merit scholarships available. Contact our finance office 
                for confidential consultation about payment plans and assistance programs.
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Scholarship & Financial Aid */}
      <Section background="white">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold text-gray-800 mb-6">
            Scholarships & <span className="text-gradient">Financial Aid</span>
          </h2>
          <p className="text-xl text-gray-600">
            Making quality education accessible through merit and need-based support programs
          </p>
        </div>
        
        <div className="grid lg:grid-cols-3 gap-8 mb-12">
          <ContentCard
            title="Academic Excellence Scholarship"
            content="Merit-based awards for outstanding academic performance covering 25%-50% of tuition fees for qualifying students who maintain high standards."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16.5 18.75h-9m9 0a3 3 0 013 3h-15a3 3 0 013-3m9 0v-3.375c0-.621-.503-1.125-1.125-1.125h-.871M7.5 18.75v-3.375c0-.621.504-1.125 1.125-1.125h.872m5.007 0H9.497m5.007 0a7.454 7.454 0 01-.982-3.172M9.497 14.25a7.454 7.454 0 00.981-3.172M5.25 4.236c-.982.143-1.954.317-2.916.52A6.003 6.003 0 007.73 9.728M5.25 4.236V4.5c0 2.108.966 3.99 2.48 5.228M5.25 4.236V2.721C7.456 2.41 9.71 2.25 12 2.25c2.291 0 4.545.16 6.75.47v1.516M7.73 9.728a6.726 6.726 0 002.748 1.35m8.272-6.842V4.5c0 2.108-.966 3.99-2.48 5.228m2.48-5.228a18.133 18.133 0 00-2.48-.546m-15.42 0a18.133 18.133 0 012.48-.546m15.42.546A18.145 18.145 0 0018.75 2.25c-2.291 0-4.545.16-6.75.47m0 0v1.516m0-1.516a18.133 18.133 0 00-2.48.546m2.48-.546a18.133 18.133 0 012.48.546m-2.48-.546v1.516m0 0a6.726 6.726 0 01-2.748-1.35m0 0a6.772 6.772 0 01-3.044-1.527M18.25 9.728v.926a6.772 6.772 0 01-3.044 1.527M18.25 9.728A6.726 6.726 0 0015.502 8.378m2.748 1.35c-.203.158-.415.304-.636.441m0 0a6.772 6.772 0 01-3.044 1.527"/>
              </svg>
            }
          />
          <ContentCard
            title="Need-Based Financial Aid"
            content="Support for families demonstrating financial need through partial tuition assistance, payment plan flexibility, and emergency financial support when required."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z"/>
              </svg>
            }
          />
          <ContentCard
            title="Talent & Leadership Awards"
            content="Recognition for exceptional abilities in arts, sports, leadership, or community service with partial fee waivers and development program support."
            icon={
              <svg className="h-6 w-6 text-white" fill="none" viewBox="0 0 24 24" strokeWidth="1.5" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11.48 3.499a.562.562 0 011.04 0l2.125 5.111a.563.563 0 00.475.345l5.518.442c.499.04.701.663.321.988l-4.204 3.602a.563.563 0 00-.182.557l1.285 5.385a.562.562 0 01-.84.61l-4.725-2.885a.563.563 0 00-.586 0L6.982 20.54a.562.562 0 01-.84-.61l1.285-5.386a.562.562 0 00-.182-.557l-4.204-3.602a.563.563 0 01.321-.988l5.518-.442a.563.563 0 00.475-.345L11.48 3.5z"/>
              </svg>
            }
          />
        </div>

        <div className="max-w-3xl mx-auto">
          <div className="bg-gradient-to-br from-royal-purple-50 to-school-yellow-50 rounded-xl p-8">
            <h3 className="text-2xl font-bold text-gray-800 mb-4 text-center">Scholarship Application Process</h3>
            <div className="grid md:grid-cols-3 gap-6 text-center">
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">1. Application</h4>
                <p className="text-sm text-gray-600">Submit scholarship application with academic records and supporting documents</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">2. Assessment</h4>
                <p className="text-sm text-gray-600">Academic evaluation, interview, and needs assessment by scholarship committee</p>
              </div>
              <div>
                <h4 className="font-semibold text-gray-800 mb-2">3. Award</h4>
                <p className="text-sm text-gray-600">Notification of scholarship decision and enrollment assistance for recipients</p>
              </div>
            </div>
          </div>
        </div>
      </Section>

      {/* Banking Details */}
      <Section background="yellow">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-800 mb-6">
              Banking Information
            </h2>
            <p className="text-xl text-gray-600">
              Official bank accounts for secure fee payments and financial transactions
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 gap-8">
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Primary Account (Naira)</h3>
              <div className="space-y-3 text-gray-700">
                <p><strong>Bank Name:</strong> First Bank of Nigeria PLC</p>
                <p><strong>Account Name:</strong> Fourier International School</p>
                <p><strong>Account Number:</strong> 1234567890</p>
                <p><strong>Sort Code:</strong> 011-000-001</p>
              </div>
              
              <div className="mt-6 bg-royal-purple-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <strong>Note:</strong> Please use student's name as payment reference for proper allocation of fees.
                </p>
              </div>
            </div>
            
            <div className="bg-white rounded-xl p-8 shadow-lg">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Alternative Account (Naira)</h3>
              <div className="space-y-3 text-gray-700">
                <p><strong>Bank Name:</strong> Access Bank PLC</p>
                <p><strong>Account Name:</strong> Fourier International School</p>
                <p><strong>Account Number:</strong> 0987654321</p>
                <p><strong>Sort Code:</strong> 044-000-001</p>
              </div>
              
              <div className="mt-6 bg-school-yellow-50 rounded-lg p-4">
                <p className="text-sm text-gray-600">
                  <strong>Important:</strong> Send payment confirmation via SMS/email with student details for verification.
                </p>
              </div>
            </div>
          </div>
          
          <div className="mt-8 text-center">
            <div className="bg-white rounded-xl p-6 shadow-lg">
              <h4 className="font-semibold text-gray-800 mb-2">Payment Confirmation</h4>
              <p className="text-gray-600 text-sm">
                Email payment receipt to: <strong>admin@fourierschool.com</strong><br/>
                SMS confirmation to: <strong>+2349035090858</strong><br/>
                Include: Student name, Class, Amount, Payment date, and Transaction reference
              </p>
            </div>
          </div>
        </div>
      </Section>

      {/* Call to Action */}
      <Section background="purple">
        <div className="text-center">
          <h2 className="text-4xl font-bold text-gray-800 mb-6">
            Ready to Invest in Your Child's Future?
          </h2>
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto">
            Contact our finance office for detailed fee information, payment plan options, 
            or to discuss scholarship opportunities. We're here to make quality education accessible.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="/admissions" className="btn-primary text-lg px-8 py-4">
              Apply Now
            </a>
            <a href="/contact" className="btn-outline text-lg px-8 py-4">
              Contact Finance Office
            </a>
          </div>
        </div>
      </Section>
    </Layout>
  );
}