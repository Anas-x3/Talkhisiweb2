import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getBySheet = query({
  args: { sheetId: v.id("sheets") },
  handler: async (ctx, args) => {
    const ratings = await ctx.db
      .query("ratings")
      .withIndex("by_sheet", (q) => q.eq("sheetId", args.sheetId))
      .order("desc")
      .take(10);

    return await Promise.all(
      ratings.map(async (rating) => {
        const user = rating.userId ? await ctx.db.get(rating.userId) : null;
        return {
          ...rating,
          user: user ? { name: user.name, email: user.email } : null,
        };
      })
    );
  },
});

export const addAnonymousRating = mutation({
  args: {
    sheetId: v.id("sheets"),
    rating: v.number(),
    comment: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("التقييم يجب أن يكون بين 1 و 5");
    }

    // Generate anonymous user identifier
    const userIdentifier = `anon_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    // Create new rating
    await ctx.db.insert("ratings", {
      sheetId: args.sheetId,
      rating: args.rating,
      comment: args.comment,
      userIdentifier,
    });

    // Update sheet's average rating
    const allRatings = await ctx.db
      .query("ratings")
      .withIndex("by_sheet", (q) => q.eq("sheetId", args.sheetId))
      .collect();

    const totalRating = allRatings.reduce((sum, r) => sum + r.rating, 0);
    const avgRating = totalRating / allRatings.length;

    await ctx.db.patch(args.sheetId, {
      rating: Math.round(avgRating * 10) / 10, // Round to 1 decimal place
      ratingCount: allRatings.length,
    });

    return "تم إضافة التقييم بنجاح";
  },
});
