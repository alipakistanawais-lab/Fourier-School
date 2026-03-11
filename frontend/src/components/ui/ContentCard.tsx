interface ContentCardProps {
  title: string;
  content: string;
  icon?: React.ReactNode;
  image?: string;
  className?: string;
  variant?: 'default' | 'featured' | 'compact';
}

export default function ContentCard({ 
  title, 
  content, 
  icon, 
  image, 
  className = '',
  variant = 'default'
}: ContentCardProps) {
  const baseClasses = 'bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300';
  
  const variantClasses = {
    default: 'p-6',
    featured: 'p-8 border-2 border-royal-purple-100',
    compact: 'p-4',
  };

  return (
    <div className={`${baseClasses} ${variantClasses[variant]} ${className}`}>
      {image && (
        <div className="mb-4 overflow-hidden rounded-lg aspect-[4/3] bg-gray-100">
          <img 
            src={image} 
            alt={title} 
            loading="lazy"
            className="w-full h-full object-cover hover:scale-105 transition-transform duration-300"
          />
        </div>
      )}
      
      {icon && (
        <div className="mb-4">
          <div className="w-12 h-12 bg-gradient-to-br from-royal-purple-500 to-school-yellow-400 rounded-lg flex items-center justify-center">
            {icon}
          </div>
        </div>
      )}
      
      <h3 className="text-xl font-bold text-gray-800 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{content}</p>
    </div>
  );
}