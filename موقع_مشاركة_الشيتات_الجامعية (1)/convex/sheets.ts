import { query, mutation } from "./_generated/server";
import { v } from "convex/values";
import { getAuthUserId } from "@convex-dev/auth/server";

export const list = query({
  args: {
    subjectId: v.optional(v.id("subjects")),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let sheets;
    
    if (args.subjectId) {
      sheets = await ctx.db
        .query("sheets")
        .withIndex("by_subject", (q) => q.eq("subjectId", args.subjectId!))
        .filter((q) => q.eq(q.field("isApproved"), true))
        .order("desc")
        .take(args.limit || 20);
    } else {
      sheets = await ctx.db
        .query("sheets")
        .filter((q) => q.eq(q.field("isApproved"), true))
        .order("desc")
        .take(args.limit || 20);
    }

    return await Promise.all(
      sheets.map(async (sheet) => {
        const subject = await ctx.db.get(sheet.subjectId);
        const uploader = sheet.uploaderId ? await ctx.db.get(sheet.uploaderId) : null;
        const fileUrl = await ctx.storage.getUrl(sheet.fileId);
        
        return {
          ...sheet,
          subject,
          uploader: uploader ? { name: uploader.name, email: uploader.email } : { name: "الإدارة", email: null },
          fileUrl,
        };
      })
    );
  },
});

export const search = query({
  args: {
    searchTerm: v.string(),
    subjectId: v.optional(v.id("subjects")),
  },
  handler: async (ctx, args) => {
    let query = ctx.db
      .query("sheets")
      .withSearchIndex("search_sheets", (q) => 
        q.search("title", args.searchTerm).eq("isApproved", true)
      );

    if (args.subjectId) {
      query = query.filter((q) => q.eq(q.field("subjectId"), args.subjectId));
    }

    const sheets = await query.take(20);

    return await Promise.all(
      sheets.map(async (sheet) => {
        const subject = await ctx.db.get(sheet.subjectId);
        const uploader = sheet.uploaderId ? await ctx.db.get(sheet.uploaderId) : null;
        const fileUrl = await ctx.storage.getUrl(sheet.fileId);
        
        return {
          ...sheet,
          subject,
          uploader: uploader ? { name: uploader.name, email: uploader.email } : { name: "الإدارة", email: null },
          fileUrl,
        };
      })
    );
  },
});

export const getById = query({
  args: { id: v.id("sheets") },
  handler: async (ctx, args) => {
    const sheet = await ctx.db.get(args.id);
    if (!sheet) return null;

    const subject = await ctx.db.get(sheet.subjectId);
    const uploader = sheet.uploaderId ? await ctx.db.get(sheet.uploaderId) : null;
    const fileUrl = await ctx.storage.getUrl(sheet.fileId);

    return {
      ...sheet,
      subject,
      uploader: uploader ? { name: uploader.name, email: uploader.email } : { name: "الإدارة", email: null },
      fileUrl,
    };
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }
    
    // Check if user is admin
    const user = await ctx.db.get(userId);
    if (!user || user.email !== "your-admin-email@example.com") {
      throw new Error("غير مصرح لك برفع الملفات");
    }
    
    return await ctx.storage.generateUploadUrl();
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    description: v.optional(v.string()),
    subjectId: v.id("subjects"),
    fileId: v.id("_storage"),
    fileName: v.string(),
    fileSize: v.number(),
    tags: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("يجب تسجيل الدخول أولاً");
    }

    // Check if user is admin
    const user = await ctx.db.get(userId);
    if (!user || user.email !== "your-admin-email@example.com") {
      throw new Error("غير مصرح لك برفع الملفات");
    }

    return await ctx.db.insert("sheets", {
      title: args.title,
      description: args.description,
      subjectId: args.subjectId,
      uploaderId: userId,
      fileId: args.fileId,
      fileName: args.fileName,
      fileSize: args.fileSize,
      downloads: 0,
      rating: 0,
      ratingCount: 0,
      tags: args.tags,
      isApproved: true,
    });
  },
});

export const incrementDownloads = mutation({
  args: { sheetId: v.id("sheets") },
  handler: async (ctx, args) => {
    const sheet = await ctx.db.get(args.sheetId);
    if (!sheet) {
      throw new Error("الملف غير موجود");
    }

    // Generate anonymous user identifier
    const userIdentifier = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Record the download
    await ctx.db.insert("downloads", {
      sheetId: args.sheetId,
      userIdentifier,
    });

    // Increment download count
    await ctx.db.patch(args.sheetId, {
      downloads: sheet.downloads + 1,
    });
  },
});
