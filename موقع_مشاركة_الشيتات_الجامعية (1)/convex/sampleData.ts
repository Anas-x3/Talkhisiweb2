import { mutation } from "./_generated/server";
import { v } from "convex/values";

export const addSampleSubjects = mutation({
  args: {},
  handler: async (ctx) => {
    // Check if subjects already exist
    const existingSubjects = await ctx.db.query("subjects").take(1);
    if (existingSubjects.length > 0) {
      return "المواد موجودة بالفعل";
    }

    const subjects = [
      // السيمستر الأول - Intro
      { name: "Intro to Histology", code: "HIST101", semester: 1, department: "طب" },
      { name: "Intro to Anatomy", code: "ANAT101", semester: 1, department: "طب" },
      { name: "Intro to Biochemistry", code: "BIOC101", semester: 1, department: "طب" },
      { name: "Intro to Physiology", code: "PHYS101", semester: 1, department: "طب" },
      
      // السيمستر الثاني - Level 1
      { name: "Histology 1", code: "HIST201", semester: 2, department: "طب" },
      { name: "Anatomy 1", code: "ANAT201", semester: 2, department: "طب" },
      { name: "Biochemistry 1", code: "BIOC201", semester: 2, department: "طب" },
      { name: "Physiology 1", code: "PHYS201", semester: 2, department: "طب" },
      
      // السيمستر الثالث - Level 2
      { name: "Histology 2", code: "HIST301", semester: 3, department: "طب" },
      { name: "Anatomy 2", code: "ANAT301", semester: 3, department: "طب" },
      { name: "Biochemistry 2", code: "BIOC301", semester: 3, department: "طب" },
      { name: "Physiology 2", code: "PHYS301", semester: 3, department: "طب" },
    ];

    for (const subject of subjects) {
      await ctx.db.insert("subjects", subject);
    }

    return `تم إضافة ${subjects.length} مادة بنجاح`;
  },
});
