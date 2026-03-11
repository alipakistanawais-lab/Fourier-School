interface StatCardProps {
  value: string | number;
  label: string;
  icon?: React.ReactNode;
  color?: 'purple' | 'yellow' | 'blue' | 'green';
}

export default function StatCard({ value, label, icon, color = 'purple' }: StatCardProps) {
  const colorClasses = {
    purple: 'from-royal-purple-500 to-royal-purple-600',
    yellow: 'from-school-yellow-400 to-school-yellow-500',
    blue: 'from-blue-500 to-blue-600',
    green: 'from-green-500 to-green-600',
  };

  return (
    <div className="bg-white rounded-xl shadow-lg p-6 text-center hover:shadow-xl transition-shadow duration-300">
      {icon && (
        <div className="mb-4">
          <div className={`w-16 h-16 bg-gradient-to-br ${colorClasses[color]} rounded-full flex items-center justify-center mx-auto text-white`}>
            {icon}
          </div>
        </div>
      )}
      <div className="text-3xl font-bold text-gray-800 mb-2">{value}</div>
      <div className="text-gray-600">{label}</div>
    </div>
  );
}