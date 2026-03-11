interface PageHeaderProps {
  title: string;
  subtitle?: string;
  backgroundImage?: string;
  gradient?: boolean;
}

export default function PageHeader({ 
  title, 
  subtitle, 
  backgroundImage,
  gradient = true 
}: PageHeaderProps) {
  return (
    <section 
      className={`relative py-20 md:py-28 ${
        gradient 
          ? 'bg-gradient-to-br from-royal-purple-600 to-royal-purple-800' 
          : 'bg-gray-900'
      } min-h-[280px] md:min-h-[340px] lg:min-h-[380px] flex items-center`}
      style={{
        backgroundImage: backgroundImage 
          ? `linear-gradient(rgba(139, 69, 193, 0.8), rgba(139, 69, 193, 0.9)), url(${backgroundImage})` 
          : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <div className="container">
        <div className="text-center text-white">
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 animate-slide-up">
            {title}
          </h1>
          {subtitle && (
            <p className="text-xl md:text-2xl opacity-90 max-w-3xl mx-auto animate-fade-in">
              {subtitle}
            </p>
          )}
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute bottom-0 left-0 right-0">
        <svg 
          viewBox="0 0 1200 120" 
          preserveAspectRatio="none" 
          className="relative block w-full h-16 fill-white"
        >
          <path d="M321.39,56.44c58-10.79,114.16-30.13,172-41.86,82.39-16.72,168.19-17.73,250.45-.39C823.78,31,906.67,72,985.66,92.83c70.05,18.48,146.53,26.09,214.34,3V0H0V27.35A600.21,600.21,0,0,0,321.39,56.44Z"></path>
        </svg>
      </div>
    </section>
  );
}