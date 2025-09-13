interface SearchBarProps {
  searchTerm: string;
  onSearchChange: (term: string) => void;
  darkMode?: boolean;
}

export function SearchBar({ searchTerm, onSearchChange, darkMode = false }: SearchBarProps) {
  return (
    <div>
      <label className={`block text-sm font-semibold mb-3 transition-colors duration-300 ${
        darkMode ? 'text-gray-300' : 'text-gray-700'
      }`}>
        البحث في التلخيصات 🔍
      </label>
      <div className="relative group">
        <input
          type="text"
          value={searchTerm}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`w-full px-5 py-4 pl-12 rounded-xl border transition-all duration-300 focus:ring-2 focus:ring-blue-500 focus:border-transparent group-hover:shadow-lg transform group-hover:scale-[1.02] ${
            darkMode 
              ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400 shadow-gray-900/50' 
              : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500 shadow-blue-100/50'
          }`}
          placeholder="ابحث عن تلخيص معين..."
        />
        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
          <svg className={`h-6 w-6 transition-all duration-300 group-hover:scale-110 ${
            darkMode ? 'text-gray-400 group-hover:text-blue-400' : 'text-gray-400 group-hover:text-blue-500'
          }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        {searchTerm && (
          <button
            onClick={() => onSearchChange("")}
            className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-600 transition-colors duration-300"
          >
            <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
