interface SectionProps {
  children: React.ReactNode;
  className?: string;
  background?: 'white' | 'gray' | 'purple' | 'yellow';
  padding?: 'small' | 'medium' | 'large';
}

export default function Section({ 
  children, 
  className = '', 
  background = 'white',
  padding = 'medium'
}: SectionProps) {
  const backgroundClasses = {
    white: 'bg-white',
    gray: 'bg-gray-50',
    purple: 'bg-royal-purple-50',
    yellow: 'bg-school-yellow-50',
  };

  const paddingClasses = {
    small: 'py-12',
    medium: 'py-16 md:py-24',
    large: 'py-24 md:py-32',
  };

  return (
    <section className={`${backgroundClasses[background]} ${paddingClasses[padding]} ${className}`}>
      <div className="container">
        {children}
      </div>
    </section>
  );
}