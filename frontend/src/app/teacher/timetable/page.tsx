import TeacherLayout from '@/components/teacher/TeacherLayout';

const periods = [
  'Monday 8:00 - Mathematics (JSS2)',
  'Tuesday 10:00 - Physics (SS1)',
  'Wednesday 11:30 - Chemistry (SS2)',
];

export default function TeacherTimetablePage() {
  return (
    <TeacherLayout>
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Timetable</h1>
        <ul className="space-y-3">
          {periods.map((period) => (
            <li key={period} className="border border-gray-100 rounded-lg px-4 py-3 text-gray-700">{period}</li>
          ))}
        </ul>
      </div>
    </TeacherLayout>
  );
}
