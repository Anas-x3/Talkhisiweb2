import { useQuery, useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { useState } from "react";
import { toast } from "sonner";
import { SheetCard } from "./SheetCard";
import { Id } from "../../convex/_generated/dataModel";

interface SheetsListProps {
  selectedSubject: string | null;
  searchTerm: string;
  darkMode?: boolean;
}

export function SheetsList({ selectedSubject, searchTerm, darkMode = false }: SheetsListProps) {
  const [isLoading, setIsLoading] = useState(false);

  // Use search query if there's a search term, otherwise use regular list
  const sheets = useQuery(
    searchTerm.trim() 
      ? api.sheets.search 
      : api.sheets.list,
    searchTerm.trim()
      ? {
          searchTerm: searchTerm.trim(),
          subjectId: selectedSubject ? (selectedSubject as Id<"subjects">) : undefined,
        }
      : {
          subjectId: selectedSubject ? (selectedSubject as Id<"subjects">) : undefined,
          limit: 20,
        }
  );

  const incrementDownloads = useMutation(api.sheets.incrementDownloads);

  const handleDownload = async (sheetId: Id<"sheets">, fileUrl: string, fileName: string) => {
    try {
      setIsLoading(true);
      
      // Increment download count
      await incrementDownloads({ sheetId });
      
      // Download the file
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast.success("تم تحميل الملف بنجاح! 🎉");
    } catch (error) {
      toast.error("حدث خطأ أثناء التحميل");
      console.error("Download error:", error);
    } finally {
      setIsLoading(false);
    }
  };

  if (sheets === undefined) {
    return (
      <div className="flex justify-center items-center py-16">
        <div className="flex flex-col items-center gap-4">
          <div className={`animate-spin rounded-full h-12 w-12 border-4 border-t-transparent ${
            darkMode ? 'border-blue-400' : 'border-blue-600'
          }`}></div>
          <p className={`text-sm font-medium ${
            darkMode ? 'text-gray-400' : 'text-gray-600'
          }`}>
            جاري تحميل التلخيصات...
          </p>
        </div>
      </div>
    );
  }

  if (sheets.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="text-8xl mb-6 animate-bounce">📄</div>
        <h3 className={`text-2xl font-bold mb-4 transition-colors duration-300 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          {searchTerm ? "لا توجد نتائج للبحث" : "لا توجد تلخيصات متاحة"}
        </h3>
        <p className={`text-lg transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          {searchTerm 
            ? "جرب البحث بكلمات مختلفة أو قم بإزالة الفلاتر"
            : "سيتم إضافة التلخيصات قريباً!"
          }
        </p>
        {searchTerm && (
          <div className="mt-6">
            <span className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${
              darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'
            }`}>
              🔍 البحث عن: "{searchTerm}"
            </span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className={`text-2xl font-bold transition-colors duration-300 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          {searchTerm ? (
            <span className="flex items-center gap-2">
              🔍 نتائج البحث 
              <span className={`text-lg px-3 py-1 rounded-full ${
                darkMode ? 'bg-blue-900 text-blue-300' : 'bg-blue-100 text-blue-700'
              }`}>
                {sheets.length}
              </span>
            </span>
          ) : (
            <span className="flex items-center gap-2">
              📚 التلخيصات المتاحة 
              <span className={`text-lg px-3 py-1 rounded-full ${
                darkMode ? 'bg-green-900 text-green-300' : 'bg-green-100 text-green-700'
              }`}>
                {sheets.length}
              </span>
            </span>
          )}
        </h2>
      </div>
      
      <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
        {sheets.map((sheet) => (
          <SheetCard
            key={sheet._id}
            sheet={sheet}
            onDownload={handleDownload}
            isLoading={isLoading}
            darkMode={darkMode}
          />
        ))}
      </div>
    </div>
  );
}
