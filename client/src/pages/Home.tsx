import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

import { FileVideo, Zap, Shield, Smartphone } from "lucide-react";
import { useLocation } from "wouter";
import { getLoginUrl } from "@/const";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const handleGetStarted = () => {
    if (isAuthenticated) {
      navigate("/converter");
    } else {
      window.location.href = getLoginUrl();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white/80 dark:bg-slate-900/80 backdrop-blur-md border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileVideo className="w-8 h-8 text-blue-500" />
            <span className="text-xl font-bold text-slate-900 dark:text-white">VideoConverter</span>
          </div>

          <nav className="hidden md:flex items-center gap-8">
            <a href="#features" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium">
              機能
            </a>
            <a href="#how-it-works" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium">
              使い方
            </a>
            <a href="/blog" className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white transition-colors text-sm font-medium">
              ガイド
            </a>
            {isAuthenticated && (
              <>
                <Button onClick={() => navigate("/converter")} variant="default" size="sm">
                  変換を開始
                </Button>
                <Button onClick={() => navigate("/history")} variant="outline" size="sm">
                  履歴
                </Button>
              </>
            )}
            {!isAuthenticated && !loading && (
              <Button onClick={handleGetStarted} variant="default" size="sm">
                ログイン
              </Button>
            )}
          </nav>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-5xl md:text-6xl font-bold text-slate-900 dark:text-white mb-6 leading-tight">
                動画を簡単に
                <br />
                <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent">
                  MP4に変換
                </span>
              </h1>
              <p className="text-xl text-slate-600 dark:text-slate-400 mb-8">
                AVI、MOV、WMV、FLV、MKVなど、様々な動画フォーマットをMP4に素早く変換します。品質を選択して、あなたのニーズに合わせた変換が可能です。
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button
                  onClick={handleGetStarted}
                  size="lg"
                  className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold shadow-lg hover:shadow-xl transition-all"
                >
                  {isAuthenticated ? "変換を開始" : "今すぐ始める"}
                </Button>
                {isAuthenticated && (
                  <Button
                    onClick={() => navigate("/history")}
                    variant="outline"
                    size="lg"
                    className="border-slate-300 dark:border-slate-700 text-slate-900 dark:text-white hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    履歴を見る
                  </Button>
                )}
              </div>
            </div>
            <div className="hidden md:block">
              <div className="relative">
                <div className="absolute inset-0 bg-gradient-to-r from-blue-500 to-purple-600 rounded-2xl blur-3xl opacity-20"></div>
                <Card className="relative p-8 bg-white dark:bg-slate-800 shadow-2xl">
                  <div className="aspect-video bg-gradient-to-br from-slate-100 to-slate-200 dark:from-slate-700 dark:to-slate-800 rounded-lg flex items-center justify-center">
                    <FileVideo className="w-24 h-24 text-slate-400" />
                  </div>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* Features Section */}
      <section id="features" className="py-20 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              強力な機能
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              最高品質の動画変換をシンプルに実現
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[
              {
                icon: FileVideo,
                title: "複数フォーマット対応",
                description: "AVI、MOV、WMV、FLV、MKVなど多数のフォーマットに対応",
              },
              {
                icon: Zap,
                title: "高速変換",
                description: "最適化されたエンジンで素早く変換を完了",
              },
              {
                icon: Shield,
                title: "安全で安心",
                description: "ファイルは自動的に削除され、プライバシーを保護",
              },
              {
                icon: Smartphone,
                title: "レスポンシブ",
                description: "モバイルからデスクトップまで、あらゆるデバイスに対応",
              },
            ].map((feature, i) => (
              <Card key={i} className="p-8 hover:shadow-lg transition-shadow">
                <feature.icon className="w-12 h-12 text-blue-500 mb-4" />
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {feature.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {feature.description}
                </p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="py-20 bg-slate-50 dark:bg-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-4">
              使い方は簡単
            </h2>
            <p className="text-xl text-slate-600 dark:text-slate-400">
              3ステップで動画を変換
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "ファイルをアップロード",
                description: "ドラッグ&ドロップまたはファイル選択で動画をアップロード",
              },
              {
                step: "2",
                title: "品質を選択",
                description: "高品質、標準、低品質から最適な品質を選択",
              },
              {
                step: "3",
                title: "ダウンロード",
                description: "変換完了後、MP4ファイルをダウンロード",
              },
            ].map((item, i) => (
              <div key={i} className="text-center">
                <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-2xl font-bold mx-auto mb-4">
                  {item.step}
                </div>
                <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-slate-600 dark:text-slate-400">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>



      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-blue-500 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            今すぐ始めましょう
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            無料で動画をMP4に変換できます
          </p>
          <Button
            onClick={handleGetStarted}
            size="lg"
            className="bg-white text-blue-600 hover:bg-slate-100 font-semibold shadow-lg hover:shadow-xl transition-all"
          >
            変換を開始
          </Button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-white font-semibold mb-4">VideoConverter</h3>
              <p className="text-sm">
                シンプルで安全な動画変換ツール
              </p>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">機能</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#features" className="hover:text-white transition-colors">変換機能</a></li>
                <li><a href="#how-it-works" className="hover:text-white transition-colors">使い方</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">サポート</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">ヘルプ</a></li>
                <li><a href="#" className="hover:text-white transition-colors">FAQ</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-white font-semibold mb-4">法務</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition-colors">プライバシー</a></li>
                <li><a href="#" className="hover:text-white transition-colors">利用規約</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 pt-8 text-center text-sm">
            <p>&copy; 2024 VideoConverter. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
