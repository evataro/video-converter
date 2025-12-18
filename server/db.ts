import { and, desc, eq, sql } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, conversions, InsertConversion, blogPosts, InsertBlogPost } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function createConversion(data: InsertConversion) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db.insert(conversions).values(data);
  // Get the inserted record
  const inserted = await db.select().from(conversions).where(eq(conversions.userId, data.userId)).orderBy(desc(conversions.createdAt)).limit(1);
  return inserted[0]!;
}

export async function getConversionById(id: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db.select().from(conversions).where(eq(conversions.id, id)).limit(1);
  return result[0];
}

export async function getUserConversions(userId: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const result = await db
    .select()
    .from(conversions)
    .where(eq(conversions.userId, userId))
    .orderBy(desc(conversions.createdAt));
  return result;
}

export async function updateConversionProgress(id: number, progress: number, status?: "pending" | "processing" | "completed" | "failed") {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  const updateData: any = { progress };
  if (status) updateData.status = status;
  if (status === "processing") updateData.startedAt = new Date();
  if (status === "completed") updateData.completedAt = new Date();
  
  await db.update(conversions).set(updateData).where(eq(conversions.id, id));
}

export async function completeConversion(id: number, convertedFileKey: string, convertedFileUrl: string, convertedFileSize: number) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(conversions)
    .set({
      status: "completed",
      progress: 100,
      convertedFileKey,
      convertedFileUrl,
      convertedFileSize,
      completedAt: new Date(),
    })
    .where(eq(conversions.id, id));
}

export async function failConversion(id: number, errorMessage: string) {
  const db = await getDb();
  if (!db) throw new Error("Database not available");
  
  await db
    .update(conversions)
    .set({
      status: "failed",
      errorMessage,
      completedAt: new Date(),
    })
    .where(eq(conversions.id, id));
}

// TODO: add more feature queries here as your schema grows.


// Blog post queries
export async function getBlogPosts(limit = 10, offset = 0) {
  const db = await getDb();
  if (!db) return [];
  
  const result = await db
    .select()
    .from(blogPosts)
    .where(eq(blogPosts.published, true))
    .orderBy(desc(blogPosts.createdAt))
    .limit(limit)
    .offset(offset);
  
  return result;
}

export async function getBlogPostBySlug(slug: string) {
  const db = await getDb();
  if (!db) return undefined;
  
  const result = await db
    .select()
    .from(blogPosts)
    .where(and(eq(blogPosts.slug, slug), eq(blogPosts.published, true)))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function createBlogPost(post: InsertBlogPost) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot create blog post: database not available");
    return undefined;
  }
  
  try {
    const result = await db.insert(blogPosts).values(post);
    return result;
  } catch (error) {
    console.error("[Database] Failed to create blog post:", error);
    throw error;
  }
}

export async function incrementBlogPostViews(slug: string) {
  const db = await getDb();
  if (!db) return;
  
  try {
    await db
      .update(blogPosts)
      .set({ viewCount: sql`${blogPosts.viewCount} + 1` })
      .where(eq(blogPosts.slug, slug));
  } catch (error) {
    console.error("[Database] Failed to increment blog post views:", error);
  }
}
