import StudentLayout from '@/components/student/StudentLayout';

const periods = [
  'Monday 8:00 - Mathematics',
  'Tuesday 10:00 - Physics',
  'Wednesday 11:30 - Chemistry',
  'Thursday 9:00 - English Language',
];

export default function StudentTimetablePage() {
  return (
    <StudentLayout>
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Timetable</h1>
        <ul className="space-y-3">
          {periods.map((period) => (
            <li key={period} className="border border-gray-100 rounded-lg px-4 py-3 text-gray-700">{period}</li>
          ))}
        </ul>
      </div>
    </StudentLayout>
  );
}
