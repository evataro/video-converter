import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { AdSenseAd } from "@/components/AdSense";

import { FileVideo, Upload, Download, Trash2, AlertCircle, CheckCircle, Clock } from "lucide-react";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";

const MAX_FILE_SIZE = 500 * 1024 * 1024; // 500MB
const SUPPORTED_FORMATS = ["avi", "mov", "wmv", "flv", "mkv", "mp4", "webm", "m4v", "3gp"];

interface ConversionJob {
  id: number;
  originalFileName: string;
  originalFormat: string;
  originalFileSize: number;
  quality: "high" | "standard" | "low";
  status: "pending" | "processing" | "completed" | "failed";
  progress: number;
  errorMessage?: string;
  convertedFileUrl?: string;
  convertedFileSize?: number;
  createdAt: Date;
  completedAt?: Date;
}

export default function Converter() {
  const { user, isAuthenticated } = useAuth();
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [quality, setQuality] = useState<"high" | "standard" | "low">("standard");
  const [isDragging, setIsDragging] = useState(false);
  const [conversions, setConversions] = useState<ConversionJob[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const uploadMutation = trpc.converter.uploadAndConvert.useMutation({
    onSuccess: (data: any) => {
      toast.success("変換を開始しました");
      setSelectedFile(null);
      const newConversion: ConversionJob = {
        ...data,
        status: data.status as "pending" | "processing" | "completed" | "failed",
      };
      setConversions([newConversion, ...conversions]);
      // Poll for progress
      pollConversionProgress(data.id);
    },
    onError: (error: any) => {
      toast.error(error.message || "変換の開始に失敗しました");
    },
  });

  const pollConversionProgress = (conversionId: number) => {
    const interval = setInterval(async () => {
      try {
        const response = await fetch(`/api/trpc/converter.getConversionProgress?input=${JSON.stringify({ conversionId })}`);
        const data = await response.json();
        
        if (data.result?.data) {
          setConversions((prev) =>
            prev.map((c) =>
              c.id === conversionId
                ? { ...c, progress: data.result.data.progress, status: data.result.data.status }
                : c
            )
          );

          if (data.result.data.status === "completed" || data.result.data.status === "failed") {
            clearInterval(interval);
            if (data.result.data.status === "completed") {
              toast.success("変換が完了しました");
            } else {
              toast.error(`変換に失敗しました: ${data.result.data.errorMessage}`);
            }
          }
        }
      } catch (error) {
        console.error("Failed to poll progress:", error);
      }
    }, 1000);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  };

  const handleFileSelect = (file: File) => {
    const extension = file.name.split(".").pop()?.toLowerCase();
    
    if (!extension || !SUPPORTED_FORMATS.includes(extension)) {
      toast.error(`サポートされていないファイル形式です: ${extension}`);
      return;
    }

    if (file.size > MAX_FILE_SIZE) {
      toast.error(`ファイルサイズが大きすぎます。最大500MBまでです。`);
      return;
    }

    setSelectedFile(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelect(e.target.files[0]);
    }
  };

  const handleConvert = async () => {
    if (!selectedFile) {
      toast.error("ファイルを選択してください");
      return;
    }

    uploadMutation.mutate({ file: selectedFile, quality });
  };

  const handleClearSelection = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 B";
    const k = 1024;
    const sizes = ["B", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + " " + sizes[i];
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

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950 dark:to-slate-900 flex items-center justify-center">
        <Card className="p-8 text-center max-w-md">
          <FileVideo className="w-16 h-16 text-slate-400 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-2">
            ログインが必要です
          </h2>
          <p className="text-slate-600 dark:text-slate-400 mb-6">
            動画を変換するにはログインしてください。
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
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-slate-900 dark:text-white mb-2">
            動画をMP4に変換
          </h1>
          <p className="text-lg text-slate-600 dark:text-slate-400">
            ドラッグ&ドロップまたはファイルを選択して変換を開始してください
          </p>
        </div>

        {/* Upload Area */}
        <Card className="mb-8 border-2 border-dashed border-slate-300 dark:border-slate-700 p-8 transition-all" 
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}>
          <div className={`text-center transition-all ${isDragging ? "bg-blue-50 dark:bg-blue-950/20 rounded-lg p-4" : ""}`}>
            <Upload className={`w-16 h-16 mx-auto mb-4 transition-colors ${isDragging ? "text-blue-500" : "text-slate-400"}`} />
            <h3 className="text-xl font-semibold text-slate-900 dark:text-white mb-2">
              動画ファイルをここにドラッグ&ドロップ
            </h3>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              または以下のボタンをクリックしてファイルを選択してください
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept={SUPPORTED_FORMATS.map((f) => `.${f}`).join(",")}
              onChange={handleFileInputChange}
              className="hidden"
            />
            <Button
              onClick={() => fileInputRef.current?.click()}
              variant="outline"
              className="border-slate-300 dark:border-slate-700"
            >
              ファイルを選択
            </Button>
            <p className="text-sm text-slate-500 dark:text-slate-500 mt-4">
              対応形式: AVI、MOV、WMV、FLV、MKV、MP4、WebM、M4V、3GP（最大500MB）
            </p>
          </div>
        </Card>

        {/* Selected File Info */}
        {selectedFile && (
          <Card className="mb-8 p-6 bg-blue-50 dark:bg-blue-950/20 border-blue-200 dark:border-blue-900">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <FileVideo className="w-8 h-8 text-blue-500" />
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">
                    {selectedFile.name}
                  </p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    {formatFileSize(selectedFile.size)}
                  </p>
                </div>
              </div>
              <Button
                onClick={handleClearSelection}
                variant="ghost"
                size="sm"
                className="text-slate-500 hover:text-slate-700 dark:hover:text-slate-300"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </Card>
        )}

        {/* Quality Selection */}
        {selectedFile && (
          <Card className="mb-8 p-6">
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-4">
              変換品質を選択
            </h3>
            <RadioGroup value={quality} onValueChange={(val) => setQuality(val as any)}>
              <div className="space-y-3">
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <RadioGroupItem value="high" id="high" />
                  <Label htmlFor="high" className="flex-1 cursor-pointer">
                    <span className="font-semibold text-slate-900 dark:text-white">高品質</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400 block">
                      最高の品質（ファイルサイズが大きい）
                    </span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <RadioGroupItem value="standard" id="standard" />
                  <Label htmlFor="standard" className="flex-1 cursor-pointer">
                    <span className="font-semibold text-slate-900 dark:text-white">標準</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400 block">
                      バランスの取れた品質とファイルサイズ（推奨）
                    </span>
                  </Label>
                </div>
                <div className="flex items-center space-x-2 p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer">
                  <RadioGroupItem value="low" id="low" />
                  <Label htmlFor="low" className="flex-1 cursor-pointer">
                    <span className="font-semibold text-slate-900 dark:text-white">低品質</span>
                    <span className="text-sm text-slate-600 dark:text-slate-400 block">
                      小さいファイルサイズ（高速変換）
                    </span>
                  </Label>
                </div>
              </div>
            </RadioGroup>
          </Card>
        )}

        {/* Convert Button */}
        {selectedFile && (
          <Button
            onClick={handleConvert}
            disabled={uploadMutation.isPending}
            className="w-full mb-12 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-6 text-lg shadow-lg hover:shadow-xl transition-all"
          >
            {uploadMutation.isPending ? "変換中..." : "変換を開始"}
          </Button>
        )}

        {/* AdSense Advertisement - Top */}
        <div className="mb-12">
          <AdSenseAd slot="1234567890" format="auto" responsive={true} />
        </div>

        {/* Conversion History */}
        {conversions.length > 0 && (
          <>

            <div>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-white mb-6">
                変換履歴
              </h2>
              <div className="space-y-4">
                {conversions.map((conversion) => (
                  <Card key={conversion.id} className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="mt-1">
                          {getStatusIcon(conversion.status)}
                        </div>
                        <div className="flex-1">
                          <p className="font-semibold text-slate-900 dark:text-white">
                            {conversion.originalFileName}
                          </p>
                          <p className="text-sm text-slate-600 dark:text-slate-400">
                            {conversion.originalFormat.toUpperCase()} → MP4 • {formatFileSize(conversion.originalFileSize)}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-500 mt-1">
                            品質: {conversion.quality === "high" ? "高品質" : conversion.quality === "standard" ? "標準" : "低品質"}
                          </p>
                        </div>
                      </div>
                      {conversion.status === "completed" && conversion.convertedFileUrl && (
                        <Button
                          onClick={() => {
                            const a = document.createElement("a");
                            a.href = conversion.convertedFileUrl!;
                            a.download = conversion.originalFileName.replace(/\.[^/.]+$/, ".mp4");
                            a.click();
                          }}
                          variant="outline"
                          size="sm"
                          className="ml-4"
                        >
                          <Download className="w-4 h-4 mr-2" />
                          ダウンロード
                        </Button>
                      )}
                    </div>

                    {conversion.status === "processing" && (
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-slate-600 dark:text-slate-400">変換中...</span>
                          <span className="text-slate-600 dark:text-slate-400">{conversion.progress}%</span>
                        </div>
                        <Progress value={conversion.progress} className="h-2" />
                      </div>
                    )}

                    {conversion.status === "completed" && (
                      <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-400">
                        <CheckCircle className="w-4 h-4" />
                        <span>変換完了 • {conversion.convertedFileSize ? formatFileSize(conversion.convertedFileSize) : ""}</span>
                      </div>
                    )}

                    {conversion.status === "failed" && (
                      <div className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400">
                        <AlertCircle className="w-4 h-4" />
                        <span>{conversion.errorMessage || "変換に失敗しました"}</span>
                      </div>
                    )}
                  </Card>
                ))}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
