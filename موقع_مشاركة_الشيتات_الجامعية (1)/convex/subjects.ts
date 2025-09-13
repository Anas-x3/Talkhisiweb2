import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {},
  handler: async (ctx) => {
    return await ctx.db.query("subjects").collect();
  },
});

export const getByDepartment = query({
  args: { department: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subjects")
      .withIndex("by_department", (q) => q.eq("department", args.department))
      .collect();
  },
});

export const getBySemester = query({
  args: { semester: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("subjects")
      .withIndex("by_semester", (q) => q.eq("semester", args.semester))
      .collect();
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    code: v.string(),
    semester: v.number(),
    department: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    // Check if user is admin (you can set your GitHub user ID here)
    const user = await ctx.db.get(userId);
    if (!user || user.email !== "your-admin-email@example.com") {
      throw new Error("غير مصرح لك بإضافة المواد");
    }

    return await ctx.db.insert("subjects", {
      name: args.name,
      code: args.code,
      semester: args.semester,
      department: args.department,
    });
  },
});
