import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  subjects: defineTable({
    name: v.string(),
    code: v.string(),
    semester: v.number(), // 1, 2, or 3
    department: v.string(),
  }).index("by_department", ["department"])
    .index("by_semester", ["semester"])
    .index("by_code", ["code"]),

  sheets: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    subjectId: v.id("subjects"),
    uploaderId: v.optional(v.id("users")), // Admin only
    fileId: v.id("_storage"),
    fileName: v.string(),
    fileSize: v.number(),
    downloads: v.number(),
    rating: v.number(),
    ratingCount: v.number(),
    tags: v.array(v.string()),
    isApproved: v.boolean(),
  }).index("by_subject", ["subjectId"])
    .index("by_uploader", ["uploaderId"])
    .index("by_rating", ["rating"])
    .index("by_downloads", ["downloads"])
    .searchIndex("search_sheets", {
      searchField: "title",
      filterFields: ["subjectId", "isApproved"]
    }),

  ratings: defineTable({
    sheetId: v.id("sheets"),
    userId: v.optional(v.id("users")), // Optional for anonymous ratings
    rating: v.number(),
    comment: v.optional(v.string()),
    userIdentifier: v.optional(v.string()), // For anonymous user identification
  }).index("by_sheet", ["sheetId"])
    .index("by_user", ["userId"])
    .index("by_sheet_user", ["sheetId", "userId"]),

  downloads: defineTable({
    sheetId: v.id("sheets"),
    userId: v.optional(v.id("users")), // Optional for anonymous downloads
    userIdentifier: v.optional(v.string()), // For anonymous user identification
  }).index("by_sheet", ["sheetId"])
    .index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});
