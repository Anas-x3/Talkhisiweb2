import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface UploadSheetProps {
  darkMode?: boolean;
}

export function UploadSheet({ darkMode = false }: UploadSheetProps) {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [selectedSubject, setSelectedSubject] = useState<Id<"subjects"> | "">("");
  const [tags, setTags] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const subjects = useQuery(api.subjects.list);
  const generateUploadUrl = useMutation(api.sheets.generateUploadUrl);
  const createSheet = useMutation(api.sheets.create);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!title.trim() || !selectedSubject || !file) {
      toast.error("يرجى ملء جميع الحقول المطلوبة");
      return;
    }

    try {
      setIsUploading(true);

      // Generate upload URL
      const uploadUrl = await generateUploadUrl();

      // Upload file
      const result = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type },
        body: file,
      });

      if (!result.ok) {
        throw new Error("فشل في رفع الملف");
      }

      const { storageId } = await result.json();

      // Create sheet record
      await createSheet({
        title: title.trim(),
        description: description.trim() || undefined,
        subjectId: selectedSubject as Id<"subjects">,
        fileId: storageId,
        fileName: file.name,
        fileSize: file.size,
        tags: tags.split(",").map(tag => tag.trim()).filter(tag => tag.length > 0),
      });

      toast.success("تم رفع التلخيص بنجاح!");
      
      // Reset form
      setTitle("");
      setDescription("");
      setSelectedSubject("");
      setTags("");
      setFile(null);
      
    } catch (error) {
      toast.error("حدث خطأ أثناء رفع التلخيص");
      console.error("Upload error:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getSemesterName = (semester: number) => {
    switch (semester) {
      case 1: return "السيمستر الأول";
      case 2: return "السيمستر الثاني";
      case 3: return "السيمستر الثالث";
      default: return `السيمستر ${semester}`;
    }
  };

  // Group subjects by semester
  const subjectsBySemester = subjects?.reduce((acc, subject) => {
    if (!acc[subject.semester]) {
      acc[subject.semester] = [];
    }
    acc[subject.semester].push(subject);
    return acc;
  }, {} as Record<number, typeof subjects>) || {};

  return (
    <div className="max-w-2xl mx-auto">
      <div className={`rounded-xl border shadow-lg p-6 ${
        darkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <h2 className={`text-2xl font-bold mb-6 ${
          darkMode ? 'text-white' : 'text-gray-900'
        }`}>
          رفع تلخيص جديد
        </h2>
        
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Title */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              عنوان التلخيص *
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              placeholder="مثال: تلخيص نهائي Anatomy"
              required
            />
          </div>

          {/* Subject */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              المادة *
            </label>
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value as Id<"subjects"> | "")}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300 text-gray-900'
              }`}
              required
            >
              <option value="">اختر المادة</option>
              {Object.entries(subjectsBySemester)
                .sort(([a], [b]) => Number(a) - Number(b))
                .map(([semester, semesterSubjects]) => (
                  <optgroup key={semester} label={getSemesterName(Number(semester))}>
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

          {/* Description */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              وصف التلخيص (اختياري)
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-300 ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              rows={3}
              placeholder="وصف مختصر عن محتوى التلخيص..."
            />
          </div>

          {/* Tags */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              الكلمات المفتاحية (اختياري)
            </label>
            <input
              type="text"
              value={tags}
              onChange={(e) => setTags(e.target.value)}
              className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300 ${
                darkMode 
                  ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
              }`}
              placeholder="مثال: نهائي, مهم, شامل (افصل بفاصلة)"
            />
            <p className={`text-xs mt-1 ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              افصل الكلمات المفتاحية بفاصلة
            </p>
          </div>

          {/* File Upload */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              الملف *
            </label>
            <div className={`border-2 border-dashed rounded-lg p-6 text-center transition-all duration-300 hover:border-blue-400 ${
              darkMode 
                ? 'border-gray-600 hover:border-blue-500' 
                : 'border-gray-300 hover:border-blue-400'
            }`}>
              <input
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                className="hidden"
                id="file-upload"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                required
              />
              <label
                htmlFor="file-upload"
                className="cursor-pointer flex flex-col items-center"
              >
                <div className="text-4xl mb-2">📎</div>
                <div className={`text-sm ${
                  darkMode ? 'text-gray-300' : 'text-gray-600'
                }`}>
                  اضغط لاختيار ملف أو اسحبه هنا
                </div>
                <div className={`text-xs mt-1 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  PDF, DOC, DOCX, JPG, PNG (حد أقصى 10MB)
                </div>
              </label>
            </div>
            
            {file && (
              <div className={`mt-3 p-3 rounded-lg ${
                darkMode ? 'bg-blue-900' : 'bg-blue-50'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <div className={`font-medium text-sm ${
                      darkMode ? 'text-blue-300' : 'text-blue-900'
                    }`}>
                      {file.name}
                    </div>
                    <div className={`text-xs ${
                      darkMode ? 'text-blue-400' : 'text-blue-600'
                    }`}>
                      {formatFileSize(file.size)}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    className="text-red-500 hover:text-red-700 transition-colors"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isUploading}
            className="w-full bg-gradient-to-r from-blue-500 to-blue-600 text-white py-3 px-4 rounded-lg hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-medium transform hover:scale-105 shadow-lg"
          >
            {isUploading ? "جاري الرفع..." : "رفع التلخيص"}
          </button>
        </form>
      </div>
    </div>
  );
}
