import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import { getDb } from "../db";
import { blogPosts } from "../../drizzle/schema";
import { eq, desc } from "drizzle-orm";

export const blogRouter = router({
  list: publicProcedure
    .input(z.object({ limit: z.number().default(10), offset: z.number().default(0) }).optional())
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return [];

      const limit = input?.limit ?? 10;
      const offset = input?.offset ?? 0;

      const result = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.published, true))
        .orderBy(desc(blogPosts.createdAt))
        .limit(limit)
        .offset(offset);

      return result;
    }),

  getBySlug: publicProcedure
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = await getDb();
      if (!db) return null;

      const result = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.slug, input.slug))
        .limit(1);

      return result.length > 0 ? result[0] : null;
    }),

  getFeatured: publicProcedure
    .query(async () => {
      const db = await getDb();
      if (!db) return [];

      const result = await db
        .select()
        .from(blogPosts)
        .where(eq(blogPosts.featured, true))
        .orderBy(desc(blogPosts.createdAt))
        .limit(3);

      return result;
    }),
});
