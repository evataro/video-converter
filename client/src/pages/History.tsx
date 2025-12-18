import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Download, Trash2, CheckCircle, AlertCircle, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { useLocation } from "wouter";

export default function History() {
  const { user, isAuthenticated } = useAuth();
  const [, navigate] = useLocation();

  const { data: conversions, isLoading } = trpc.converter.getConversionHistory.useQuery(
    { userId: user?.id || 0 },
    { enabled: !!user?.id && isAuthenticated }
  );

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
  };

  const formatDate = (date: Date) => {
    return new Date(date).toLocaleDateString("ja-JP", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "completed":
        return <CheckCircle className="w-5 h-5 text-green-500" />;
      case "failed":
        return <AlertCircle className="w-5 h-5 text-red-500" />;
      case "processing":
        return <Clock className="w-5 h-5 text-blue-500 animate-spin" />;
      default:
        return <Clock className="w-5 h-5 text-slate-400" />;
    }
  };

  const getStatusLabel = (status: string) => {
    switch (status) {
      case "completed":
        return "完了";
      case "failed":
        return "失敗";
      case "processing":
        return "処理中";
      default:
        return "待機中";
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            ログインが必要です
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            履歴を表示するにはログインしてください。
          </p>
          <Button className="w-full bg-gradient-to-r from-blue-500 to-purple-600">
            ログイン
          </Button>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 py-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-2">
                変換履歴
              </h1>
              <p className="text-lg text-slate-600 dark:text-slate-400">
                過去の変換ファイルを確認・ダウンロードできます
              </p>
            </div>
            <Button
              onClick={() => navigate("/converter")}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold"
            >
              新しく変換
            </Button>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
              <Card key={i} className="p-6 animate-pulse">
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/4 mb-4"></div>
                <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2"></div>
              </Card>
            ))}
          </div>
        )}

        {/* Empty State */}
        {!isLoading && (!conversions || conversions.length === 0) && (
          <Card className="p-12 text-center">
            <Clock className="w-16 h-16 text-slate-400 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-slate-900 dark:text-white mb-2">
              変換履歴がありません
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              まだ動画を変換していません。変換を開始してください。
            </p>
            <Button
              onClick={() => navigate("/converter")}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold"
            >
              変換を開始
            </Button>
          </Card>
        )}

        {/* Conversion History Table */}
        {!isLoading && conversions && conversions.length > 0 && (
          <div className="space-y-4">
            {conversions.map((conversion: any) => (
              <Card key={conversion.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="mt-1">
                      {getStatusIcon(conversion.status)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold text-slate-900 dark:text-white">
                          {conversion.originalFileName}
                        </h3>
                        <span className="px-2 py-1 rounded-full text-xs font-medium bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                          {getStatusLabel(conversion.status)}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">元のフォーマット</p>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {conversion.originalFormat.toUpperCase()}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">ファイルサイズ</p>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {formatFileSize(conversion.originalFileSize)}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">品質</p>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {conversion.quality === "high"
                              ? "高品質"
                              : conversion.quality === "standard"
                              ? "標準"
                              : "低品質"}
                          </p>
                        </div>
                        <div>
                          <p className="text-slate-500 dark:text-slate-400">変換日時</p>
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {formatDate(conversion.createdAt)}
                          </p>
                        </div>
                      </div>

                      {conversion.status === "completed" && conversion.convertedFileSize && (
                        <div className="mt-3 p-3 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
                          <p className="text-sm text-green-700 dark:text-green-400">
                            変換完了 • {formatFileSize(conversion.convertedFileSize)}
                          </p>
                        </div>
                      )}

                      {conversion.status === "failed" && conversion.errorMessage && (
                        <div className="mt-3 p-3 rounded-lg bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900">
                          <p className="text-sm text-red-700 dark:text-red-400">
                            {conversion.errorMessage}
                          </p>
                        </div>
                      )}
                    </div>
                  </div>

                  {conversion.status === "completed" && conversion.convertedFileUrl && (
                    <div className="flex gap-2 ml-4">
                      <Button
                        onClick={() => {
                          const a = document.createElement("a");
                          a.href = conversion.convertedFileUrl;
                          a.download = conversion.originalFileName.replace(/\.[^/.]+$/, ".mp4");
                          a.click();
                        }}
                        variant="outline"
                        size="sm"
                        className="whitespace-nowrap"
                      >
                        <Download className="w-4 h-4 mr-2" />
                        ダウンロード
                      </Button>
                    </div>
                  )}
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
