import ParentLayout from '@/components/parent/ParentLayout';

const schedule = [
  'Monday: Mathematics and English sessions',
  'Tuesday: Basic Science and ICT sessions',
  'Wednesday: Civic and Fine Arts sessions',
];

export default function ParentTimetablePage() {
  return (
    <ParentLayout>
      <div className="bg-white rounded-xl p-6 shadow-lg">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">Children Timetable</h1>
        <ul className="space-y-3">
          {schedule.map((entry) => (
            <li key={entry} className="border border-gray-100 rounded-lg px-4 py-3 text-gray-700">{entry}</li>
          ))}
        </ul>
      </div>
    </ParentLayout>
  );
}
