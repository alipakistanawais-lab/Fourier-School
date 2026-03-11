import StudentLayout from '@/components/student/StudentLayout';

const events = [
  { date: '2026-09-05', title: 'Term Resumption' },
  { date: '2026-10-15', title: 'Mid-Term Assessment Week' },
  { date: '2026-12-10', title: 'Examination Week' },
];

export default function StudentAcademicCalendarPage() {
  return (
    <StudentLayout>
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Academic Calendar</h1>
        <ul className="space-y-3">
          {events.map((event) => (
            <li key={event.date} className="flex items-center justify-between border border-gray-100 rounded-lg px-4 py-3">
              <span className="text-gray-700">{event.title}</span>
              <span className="text-sm text-gray-500">{event.date}</span>
            </li>
          ))}
        </ul>
      </div>
    </StudentLayout>
  );
}
