import { useState, useEffect } from "react";
import { useRoute } from "wouter";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Loader2, ArrowLeft } from "lucide-react";
import { Streamdown } from "streamdown";

export default function Blog() {
  const [route, params] = useRoute("/blog/:slug");
  const [isListView, setIsListView] = useState(!params?.slug);

  useEffect(() => {
    if (isListView) {
      document.title = "動画変換ガイド | VideoConverter - 無料MP4変換ツール";
      const metaDescription = document.querySelector('meta[name="description"]');
      if (metaDescription) {
        metaDescription.setAttribute(
          "content",
          "MP4変換の方法、動画フォーマット比較、YouTube変換、動画編集、モバイル最適化など、動画変換に関する包括的なガイド。初心者向けから上級者向けまで、役立つ情報が満載。"
        );
      }
    }
  }, [isListView]);

  if (isListView) {
    return <BlogList />;
  }

  if (params?.slug) {
    return <BlogPost slug={params.slug} />;
  }

  return <BlogList />;
}

function BlogList() {
  const { data: posts, isLoading } = trpc.blog.list.useQuery();
  const { data: featured } = trpc.blog.getFeatured.useQuery();

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            動画変換ガイド
          </h1>
          <p className="text-lg text-gray-600">
            MP4変換の方法から、動画フォーマットの選び方まで、役立つ情報をお届けします。
          </p>
        </div>

        {/* Featured Post */}
        {featured && Array.isArray(featured) && featured.length > 0 && (
          <Card className="mb-12 overflow-hidden hover:shadow-lg transition-shadow">
            <div className="p-8 bg-gradient-to-r from-blue-500 to-indigo-600 text-white">
              <span className="inline-block bg-white/20 px-3 py-1 rounded-full text-sm mb-4">
                注目記事
              </span>
              <h2 className="text-3xl font-bold mb-4">{featured[0].title}</h2>
              <p className="text-blue-100 mb-6">{featured[0].description || featured[0].content.substring(0, 150)}</p>
              <a href={`/blog/${featured[0].slug}`}>
                <Button className="bg-white text-blue-600 hover:bg-blue-50">
                  詳しく読む
                </Button>
              </a>
            </div>
          </Card>
        )}

        {/* Posts Grid */}
        {isLoading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <div className="grid gap-6">
            {posts?.map((post: any) => (
              <Card key={post.id} className="p-6 hover:shadow-lg transition-shadow">
                <a href={`/blog/${post.slug}`} className="block group">
                  <h3 className="text-2xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors mb-2">
                    {post.title}
                  </h3>
                  <p className="text-gray-600 mb-4">{post.description || post.content.substring(0, 150)}</p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-500">
                      {new Date(post.createdAt).toLocaleDateString('ja-JP')}
                    </span>
                    <span className="text-blue-600 group-hover:translate-x-1 transition-transform">
                      →
                    </span>
                  </div>
                </a>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function BlogPost({ slug }: { slug: string }) {
  const { data: post, isLoading } = trpc.blog.getBySlug.useQuery({ slug });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!post) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center">
        <Card className="p-8 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">記事が見つかりません</h2>
          <a href="/blog" className="text-blue-600 hover:underline">
            ← ブログに戻る
          </a>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-12 px-4">
      <div className="max-w-3xl mx-auto">
        <a href="/blog" className="flex items-center text-blue-600 hover:text-blue-800 mb-8">
          <ArrowLeft className="w-4 h-4 mr-2" />
          ブログに戻る
        </a>

        <article className="bg-white rounded-lg shadow-lg p-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">{post.title}</h1>
          <div className="flex items-center gap-4 text-gray-600 mb-8 pb-8 border-b">
            <span>{new Date(post.createdAt).toLocaleDateString('ja-JP')}</span>
            <span>•</span>
            <span>読了時間: 5 分</span>
          </div>

          <div className="prose prose-lg max-w-none">
            <Streamdown>{post.content}</Streamdown>
          </div>
        </article>
      </div>
    </div>
  );
}
