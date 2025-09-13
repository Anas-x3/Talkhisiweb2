import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { toast } from "sonner";
import { Id } from "../../convex/_generated/dataModel";

interface SheetCardProps {
  sheet: any;
  onDownload: (sheetId: Id<"sheets">, fileUrl: string, fileName: string) => void;
  isLoading: boolean;
  darkMode?: boolean;
}

export function SheetCard({ sheet, onDownload, isLoading, darkMode = false }: SheetCardProps) {
  const [showRating, setShowRating] = useState(false);
  const [rating, setRating] = useState(0);
  const [comment, setComment] = useState("");
  const [isSubmittingRating, setIsSubmittingRating] = useState(false);
  
  const ratings = useQuery(api.ratings.getBySheet, { sheetId: sheet._id });
  const addRating = useMutation(api.ratings.addAnonymousRating);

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

  const renderStars = (rating: number, interactive = false, onRate?: (rating: number) => void) => {
    return (
      <div className="flex gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            onClick={() => interactive && onRate?.(star)}
            className={`text-lg transition-all duration-300 ${
              star <= rating 
                ? "text-yellow-400 transform scale-110 drop-shadow-lg" 
                : darkMode ? "text-gray-600" : "text-gray-300"
            } ${interactive ? "hover:text-yellow-400 cursor-pointer hover:scale-125 hover:rotate-12" : ""}`}
            disabled={!interactive}
          >
            ⭐
          </button>
        ))}
      </div>
    );
  };

  const handleSubmitRating = async () => {
    if (rating === 0) {
      toast.error("يرجى اختيار تقييم");
      return;
    }

    try {
      setIsSubmittingRating(true);
      await addRating({
        sheetId: sheet._id,
        rating,
        comment: comment.trim() || undefined,
      });
      toast.success("شكراً لتقييمك! 🌟");
      setShowRating(false);
      setRating(0);
      setComment("");
    } catch (error) {
      toast.error("حدث خطأ أثناء إضافة التقييم");
    } finally {
      setIsSubmittingRating(false);
    }
  };

  return (
    <div className={`rounded-2xl border transition-all duration-500 p-6 hover:shadow-2xl hover:scale-105 transform group ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-800 to-gray-900 border-gray-700 hover:border-gray-600 shadow-gray-900/50' 
        : 'bg-gradient-to-br from-white to-gray-50 border-gray-200 hover:border-blue-300 hover:shadow-blue-100/50'
    }`}>
      <div className="space-y-5">
        {/* Header */}
        <div>
          <h3 className={`font-bold text-xl mb-3 transition-colors duration-300 group-hover:text-blue-600 ${
            darkMode ? 'text-white' : 'text-gray-900'
          }`}>
            {sheet.title}
          </h3>
          <div className="flex items-center gap-3 text-sm">
            <span className={`px-4 py-2 rounded-full font-semibold transition-all duration-300 hover:scale-105 ${
              darkMode 
                ? 'bg-gradient-to-r from-blue-900 to-blue-800 text-blue-300' 
                : 'bg-gradient-to-r from-blue-100 to-blue-200 text-blue-700'
            }`}>
              {sheet.subject?.name}
            </span>
            <span className={`transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>•</span>
            <span className={`font-medium transition-colors duration-300 ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
              {getSemesterName(sheet.subject?.semester)}
            </span>
          </div>
        </div>

        {/* Description */}
        {sheet.description && (
          <p className={`text-sm line-clamp-2 transition-colors duration-300 ${
            darkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {sheet.description}
          </p>
        )}

        {/* Tags */}
        {sheet.tags.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {sheet.tags.map((tag: string, index: number) => (
              <span
                key={index}
                className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-300 hover:scale-105 ${
                  darkMode 
                    ? 'bg-gradient-to-r from-gray-700 to-gray-600 text-gray-300' 
                    : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-700'
                }`}
              >
                #{tag}
              </span>
            ))}
          </div>
        )}

        {/* Stats */}
        <div className={`flex items-center justify-between text-sm transition-colors duration-300 ${
          darkMode ? 'text-gray-400' : 'text-gray-600'
        }`}>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              {renderStars(sheet.rating)}
              <span className="font-medium">({sheet.ratingCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">📥</span>
              <span className="font-medium">{sheet.downloads}</span>
            </div>
          </div>
          <div className={`text-xs px-2 py-1 rounded-full font-medium ${
            darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-600'
          }`}>
            {formatFileSize(sheet.fileSize)}
          </div>
        </div>

        {/* Uploader */}
        <div className={`text-xs transition-colors duration-300 ${
          darkMode ? 'text-gray-500' : 'text-gray-500'
        }`}>
          رفع بواسطة: {sheet.uploader?.name || "الإدارة"} 👨‍⚕️
        </div>

        {/* Actions */}
        <div className="flex gap-3">
          <button
            onClick={() => onDownload(sheet._id, sheet.fileUrl, sheet.fileName)}
            disabled={isLoading || !sheet.fileUrl}
            className="flex-1 bg-gradient-to-r from-blue-500 to-blue-600 text-white px-6 py-3 rounded-xl hover:from-blue-600 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold transform hover:scale-105 shadow-lg shadow-blue-500/25"
          >
            {isLoading ? "جاري التحميل... ⏳" : "تحميل 📥"}
          </button>
          
          <button
            onClick={() => setShowRating(!showRating)}
            className={`px-4 py-3 border rounded-xl transition-all duration-300 hover:scale-105 font-medium ${
              darkMode 
                ? 'border-gray-600 hover:bg-gray-700 text-gray-300' 
                : 'border-gray-300 hover:bg-gray-50 text-gray-700'
            }`}
          >
            ⭐
          </button>
        </div>

        {/* Rating Form */}
        {showRating && (
          <div className={`border-t pt-5 space-y-4 transition-all duration-300 ${
            darkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div>
              <label className={`block text-sm font-semibold mb-3 transition-colors duration-300 ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                تقييمك:
              </label>
              {renderStars(rating, true, setRating)}
            </div>
            
            <div>
              <label className={`block text-sm font-semibold mb-2 transition-colors duration-300 ${
                darkMode ? 'text-gray-300' : 'text-gray-700'
              }`}>
                تعليق (اختياري):
              </label>
              <textarea
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                className={`w-full px-4 py-3 border rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all duration-300 ${
                  darkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                }`}
                rows={3}
                placeholder="اكتب تعليقك هنا..."
              />
            </div>
            
            <div className="flex gap-3">
              <button
                onClick={handleSubmitRating}
                disabled={isSubmittingRating}
                className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-2 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-300 text-sm transform hover:scale-105 font-semibold shadow-lg shadow-green-500/25 disabled:opacity-50"
              >
                {isSubmittingRating ? "جاري الإضافة..." : "إضافة التقييم ✨"}
              </button>
              <button
                onClick={() => setShowRating(false)}
                className={`px-6 py-2 rounded-xl transition-all duration-300 text-sm transform hover:scale-105 font-semibold ${
                  darkMode 
                    ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' 
                    : 'bg-gray-300 text-gray-700 hover:bg-gray-400'
                }`}
              >
                إلغاء
              </button>
            </div>
          </div>
        )}

        {/* Recent Comments */}
        {ratings && ratings.length > 0 && (
          <div className={`border-t pt-5 transition-all duration-300 ${
            darkMode ? 'border-gray-700' : 'border-gray-200'
          }`}>
            <div className={`text-sm font-semibold mb-3 transition-colors duration-300 ${
              darkMode ? 'text-gray-300' : 'text-gray-700'
            }`}>
              التعليقات الأخيرة: 💬
            </div>
            <div className="space-y-3 max-h-40 overflow-y-auto">
              {ratings.slice(0, 3).map((rating) => (
                <div key={rating._id} className={`text-xs p-3 rounded-xl transition-all duration-300 ${
                  darkMode ? 'bg-gray-700/50' : 'bg-gray-50'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    {renderStars(rating.rating)}
                    <span className={`font-medium transition-colors duration-300 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      {rating.user?.name || "مجهول"}
                    </span>
                  </div>
                  {rating.comment && (
                    <p className={`transition-colors duration-300 ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      {rating.comment}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
