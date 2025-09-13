import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";

interface SubjectFilterProps {
  selectedSubject: string | null;
  onSubjectChange: (subjectId: string | null) => void;
  darkMode?: boolean;
}

export function SubjectFilter({ selectedSubject, onSubjectChange, darkMode = false }: SubjectFilterProps) {
  const subjects = useQuery(api.subjects.list);

  if (!subjects) {
    return (
      <div className="animate-pulse">
        <div className={`h-14 rounded-xl ${
          darkMode ? 'bg-gray-700' : 'bg-gray-200'
        }`}></div>
      </div>
    );
  }

  // Group subjects by semester
  const subjectsBySemester = subjects.reduce((acc, subject) => {
    if (!acc[subject.semester]) {
      acc[subject.semester] = [];
    }
    acc[subject.semester].push(subject);
    return acc;
  }, {} as Record<number, typeof subjects>);

  const getSemesterName = (semester: number) => {
    switch (semester) {
      case 1: return "السيمستر الأول";
      case 2: return "السيمستر الثاني";
      case 3: return "السيمستر الثالث";
      default: return `السيمستر ${semester}`;
    }
  };

  const getSemesterEmoji = (semester: number) => {
    switch (semester) {
      case 1: return "🌱";
      case 2: return "🌿";
      case 3: return "🌳";
      default: return "📚";
    }
  };

  return (
    <div>
      <label className={`block text-sm font-semibold mb-3 transition-colors duration-300 ${
        darkMode ? 'text-gray-300' : 'text-gray-700'
      }`}>
        فلترة حسب المادة 📋
      </label>
      <select
        value={selectedSubject || ""}
        onChange={(e) => onSubjectChange(e.target.value || null)}
        className={`w-full px-5 py-4 rounded-xl border transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent hover:shadow-lg transform hover:scale-[1.02] font-medium ${
          darkMode 
            ? 'bg-gray-800 border-gray-600 text-white shadow-gray-900/50' 
            : 'bg-white border-gray-300 text-gray-900 shadow-blue-100/50'
        }`}
      >
        <option value="">جميع المواد 📚</option>
        {Object.entries(subjectsBySemester)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([semester, semesterSubjects]) => (
            <optgroup key={semester} label={`${getSemesterEmoji(Number(semester))} ${getSemesterName(Number(semester))}`}>
              {semesterSubjects
                .sort((a, b) => a.name.localeCompare(b.name, 'en'))
                .map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.name}
                  </option>
                ))}
            </optgroup>
          ))}
      </select>
    </div>
  );
}
