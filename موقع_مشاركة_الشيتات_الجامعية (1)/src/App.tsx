import { Authenticated, Unauthenticated, useQuery } from "convex/react";
import { api } from "../convex/_generated/api";
import { SignInForm } from "./SignInForm";
import { SignOutButton } from "./SignOutButton";
import { Toaster } from "sonner";
import { useState, useEffect } from "react";
import { SheetsList } from "./components/SheetsList";
import { UploadSheet } from "./components/UploadSheet";
import { SubjectFilter } from "./components/SubjectFilter";
import { SearchBar } from "./components/SearchBar";
import { useMutation } from "convex/react";
import { toast } from "sonner";

export default function App() {
  const [selectedSubject, setSelectedSubject] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [darkMode, setDarkMode] = useState(false);
  const addSampleSubjects = useMutation(api.sampleData.addSampleSubjects);

  // Load dark mode preference
  useEffect(() => {
    const savedDarkMode = localStorage.getItem('darkMode') === 'true';
    setDarkMode(savedDarkMode);
    if (savedDarkMode) {
      document.documentElement.classList.add('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    localStorage.setItem('darkMode', newDarkMode.toString());
    if (newDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const handleAddSampleData = async () => {
    try {
      const result = await addSampleSubjects();
      toast.success(result);
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة المواد");
    }
  };

  return (
    <div className={`min-h-screen flex flex-col transition-all duration-500 ${
      darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-white to-purple-50'
    }`}>
      <header className={`sticky top-0 z-10 backdrop-blur-md border-b shadow-xl transition-all duration-500 ${
        darkMode 
          ? 'bg-gray-800/95 border-gray-700 shadow-gray-900/20' 
          : 'bg-white/95 border-gray-200 shadow-blue-100/50'
      }`}>
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-3">
                <div className="text-3xl animate-bounce">📚</div>
                <h1 className={`text-3xl font-bold bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent animate-pulse`}>
                  تلخيصي
                </h1>
                <span className={`text-sm px-3 py-1 rounded-full font-medium transition-all duration-300 hover:scale-105 ${
                  darkMode ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-gray-300' : 'bg-gradient-to-r from-blue-100 to-purple-100 text-blue-700'
                }`}>
                  كلية الطب
                </span>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {/* Dark Mode Toggle */}
              <button
                onClick={toggleDarkMode}
                className={`p-3 rounded-xl transition-all duration-300 hover:scale-110 transform hover:rotate-12 ${
                  darkMode 
                    ? 'bg-gradient-to-r from-yellow-400 to-orange-500 text-gray-900 hover:from-yellow-300 hover:to-orange-400 shadow-lg shadow-yellow-500/25' 
                    : 'bg-gradient-to-r from-gray-700 to-gray-900 text-yellow-400 hover:from-gray-600 hover:to-gray-800 shadow-lg shadow-gray-500/25'
                }`}
                title={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              >
                {darkMode ? '☀️' : '🌙'}
              </button>

              <Authenticated>
                <button
                  onClick={handleAddSampleData}
                  className="px-4 py-2 text-sm bg-gradient-to-r from-green-500 to-emerald-600 text-white rounded-xl hover:from-green-600 hover:to-emerald-700 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/25 font-medium"
                >
                  إضافة المواد
                </button>
                <SignOutButton />
              </Authenticated>
              
              <Unauthenticated>
                <button
                  onClick={() => document.getElementById('admin-login')?.scrollIntoView({ behavior: 'smooth' })}
                  className={`px-4 py-2 text-sm rounded-xl transition-all duration-300 transform hover:scale-105 font-medium ${
                    darkMode 
                      ? 'bg-gradient-to-r from-gray-700 to-gray-800 text-gray-300 hover:from-gray-600 hover:to-gray-700 shadow-lg shadow-gray-700/25' 
                      : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700 hover:from-gray-200 hover:to-gray-300 shadow-lg shadow-gray-300/25'
                  }`}
                >
                  دخول الإدارة
                </button>
              </Unauthenticated>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1">
        <Unauthenticated>
          {/* Public View */}
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="text-center mb-12">
              <h2 className={`text-4xl font-bold mb-4 transition-colors duration-300 ${
                darkMode ? 'text-white' : 'text-gray-900'
              }`}>
                مرحباً بك في تلخيصي
              </h2>
              <p className={`text-xl transition-colors duration-300 ${
                darkMode ? 'text-gray-300' : 'text-gray-600'
              }`}>
                منصة مشاركة التلخيصات والملفات الطبية
              </p>
              <div className="mt-6 flex justify-center">
                <div className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
                  darkMode ? 'bg-blue-900/50 text-blue-300' : 'bg-blue-100 text-blue-700'
                }`}>
                  <span>📖</span>
                  <span>3 سيمسترات • 12 مادة • تلخيصات مجانية</span>
                </div>
              </div>
            </div>

            <div className="space-y-8">
              <div className="flex flex-col lg:flex-row gap-6">
                <div className="flex-1">
                  <SearchBar 
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    darkMode={darkMode}
                  />
                </div>
                <div className="lg:w-80">
                  <SubjectFilter
                    selectedSubject={selectedSubject}
                    onSubjectChange={setSelectedSubject}
                    darkMode={darkMode}
                  />
                </div>
              </div>
              <SheetsList 
                selectedSubject={selectedSubject}
                searchTerm={searchTerm}
                darkMode={darkMode}
              />
            </div>

            {/* Admin Login Section */}
            <div id="admin-login" className={`mt-20 max-w-md mx-auto p-8 rounded-2xl border transition-all duration-300 ${
              darkMode 
                ? 'bg-gray-800/80 border-gray-700 shadow-2xl shadow-gray-900/50' 
                : 'bg-white/80 border-gray-200 shadow-2xl shadow-blue-100/50'
            } backdrop-blur-sm`}>
              <div className="text-center mb-8">
                <div className="text-4xl mb-4">🔐</div>
                <h3 className={`text-2xl font-bold mb-2 transition-colors duration-300 ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  دخول الإدارة
                </h3>
                <p className={`text-sm transition-colors duration-300 ${
                  darkMode ? 'text-gray-400' : 'text-gray-600'
                }`}>
                  للإدارة فقط - رفع وإدارة الملفات
                </p>
              </div>
              <SignInForm />
            </div>
          </div>
        </Unauthenticated>

        <Authenticated>
          <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="mb-8">
              <div className={`flex bg-gradient-to-r p-1 rounded-xl shadow-lg ${
                darkMode 
                  ? 'from-gray-700 to-gray-800' 
                  : 'from-gray-100 to-gray-200'
              }`}>
                <button
                  onClick={() => {}}
                  className={`flex-1 py-3 px-6 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105 ${
                    darkMode
                      ? 'bg-gradient-to-r from-gray-600 to-gray-700 text-white shadow-xl'
                      : 'bg-gradient-to-r from-white to-gray-50 text-blue-600 shadow-xl'
                  }`}
                >
                  🛠️ إدارة الملفات
                </button>
              </div>
            </div>

            <UploadSheet darkMode={darkMode} />
          </div>
        </Authenticated>
      </main>
      
      <Toaster 
        theme={darkMode ? 'dark' : 'light'}
        position="top-center"
        toastOptions={{
          duration: 4000,
          style: {
            background: darkMode ? '#374151' : '#ffffff',
            color: darkMode ? '#ffffff' : '#000000',
            border: darkMode ? '1px solid #4B5563' : '1px solid #E5E7EB',
          },
        }}
      />
    </div>
  );
}
