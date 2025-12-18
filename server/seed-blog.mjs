import { drizzle } from "drizzle-orm/mysql2";
import { blogPosts } from "../drizzle/schema.ts";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function seedBlogPosts() {
  try {
    // データベース接続
    if (!process.env.DATABASE_URL) {
      throw new Error("DATABASE_URL environment variable is not set");
    }

    const db = drizzle(process.env.DATABASE_URL);

    // blog_articles.jsonを読み込み
    const blogArticlesPath = path.join(__dirname, "../blog_articles.json");
    const articlesData = fs.readFileSync(blogArticlesPath, "utf-8");
    const articles = JSON.parse(articlesData);

    console.log(`${articles.length}件のブログ記事をデータベースに挿入します...`);

    // 既存のブログ記事を削除（オプション）
    // await db.delete(blogPosts);

    // ブログ記事を挿入
    for (const article of articles) {
      await db.insert(blogPosts).values({
        slug: article.slug,
        title: article.title,
        description: article.description,
        content: article.content,
        author: article.author || "VideoConverter",
        category: article.category || "guide",
        tags: article.tags || "",
        featured: article.featured || false,
        published: article.published || true,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log(`✓ ${article.title}`);
    }

    console.log(`\n✅ ${articles.length}件のブログ記事を正常に挿入しました！`);
    process.exit(0);
  } catch (error) {
    console.error("❌ エラーが発生しました:", error);
    process.exit(1);
  }
}

seedBlogPosts();
