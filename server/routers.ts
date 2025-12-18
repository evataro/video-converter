import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, router, protectedProcedure } from "./_core/trpc";
import { blogRouter } from "./routers/blog";
import { z } from "zod";
import {
  createConversion,
  getConversionById,
  getUserConversions,
  updateConversionProgress,
  completeConversion,
  failConversion,
} from "./db";
import { storagePut, storageGet } from "./storage";
import { TRPCError } from "@trpc/server";

// Mock conversion progress storage (in production, use database or Redis)
const conversionProgress: Record<number, { progress: number; status: string }> = {};

export const appRouter = router({
  system: systemRouter,
  blog: blogRouter,
  auth: router({
    me: publicProcedure.query((opts) => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return {
        success: true,
      } as const;
    }),
  }),

  converter: router({
    uploadAndConvert: protectedProcedure
      .input(
        z.object({
          file: z.instanceof(File),
          quality: z.enum(["high", "standard", "low"]),
        })
      )
      .mutation(async ({ input, ctx }): Promise<{
        id: number;
        originalFileName: string;
        originalFormat: string;
        originalFileSize: number;
        quality: "high" | "standard" | "low";
        status: "pending" | "processing" | "completed" | "failed";
        progress: number;
        createdAt: Date;
      }> => {
        const { file, quality } = input;
        const userId = ctx.user.id;

        // Validate file
        const maxSize = 500 * 1024 * 1024; // 500MB
        if (file.size > maxSize) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: "ファイルサイズが大きすぎます。最大500MBまでです。",
          });
        }

        const supportedFormats = ["avi", "mov", "wmv", "flv", "mkv", "mp4", "webm", "m4v", "3gp"];
        const extension = file.name.split(".").pop()?.toLowerCase();
        if (!extension || !supportedFormats.includes(extension)) {
          throw new TRPCError({
            code: "BAD_REQUEST",
            message: `サポートされていないファイル形式です: ${extension}`,
          });
        }

        // Upload original file to S3
        const buffer = await file.arrayBuffer();
        const fileKey = `conversions/${userId}/${Date.now()}-${file.name}`;
        const { url: originalFileUrl } = await storagePut(
          fileKey,
          Buffer.from(buffer),
          file.type || "video/mp4"
        );

        // Create conversion record
        const conversion = await createConversion({
          userId,
          originalFileName: file.name,
          originalFormat: extension,
          originalFileSize: file.size,
          originalFileKey: fileKey,
          originalFileUrl,
          quality,
          status: "pending",
          progress: 0,
        });

        // Simulate conversion process (in production, use a job queue like Bull or Celery)
        simulateConversion(conversion.id, userId);

        return {
          id: conversion.id,
          originalFileName: file.name,
          originalFormat: extension,
          originalFileSize: file.size,
          quality,
          status: "pending" as "pending" | "processing" | "completed" | "failed",
          progress: 0,
          createdAt: conversion.createdAt,
        };
      }),

    getConversionHistory: protectedProcedure
      .input(z.object({ userId: z.number() }))
      .query(async ({ input, ctx }) => {
        if (input.userId !== ctx.user.id) {
          throw new TRPCError({
            code: "FORBIDDEN",
            message: "他のユーザーの履歴にはアクセスできません",
          });
        }

        const conversions = await getUserConversions(input.userId);
        return conversions;
      }),

    getConversionProgress: publicProcedure
      .input(z.object({ conversionId: z.number() }))
      .query(async ({ input }) => {
        const conversion = await getConversionById(input.conversionId);
        if (!conversion) {
          throw new TRPCError({
            code: "NOT_FOUND",
            message: "変換が見つかりません",
          });
        }

        return {
          id: conversion.id,
          progress: conversion.progress,
          status: conversion.status as "pending" | "processing" | "completed" | "failed",
          errorMessage: conversion.errorMessage,
        };
      }),
  }),
});

/**
 * Simulate video conversion process
 * In production, this should be handled by a background job queue
 */
function simulateConversion(conversionId: number, userId: number) {
  // Simulate conversion with progress updates
  let progress = 0;
  const interval = setInterval(async () => {
    progress += Math.random() * 20;
    if (progress > 100) progress = 100;

    await updateConversionProgress(conversionId, Math.floor(progress), "processing");
        conversionProgress[conversionId] = {
          progress: Math.floor(progress),
          status: "processing" as const,
        };

    if (progress >= 100) {
      clearInterval(interval);

      // Simulate successful conversion
      try {
        // In production, generate actual MP4 file
        const mockConvertedBuffer = Buffer.from("mock-mp4-data");
        const convertedFileKey = `conversions/${userId}/${conversionId}-output.mp4`;
        const { url: convertedFileUrl } = await storagePut(
          convertedFileKey,
          mockConvertedBuffer,
          "video/mp4"
        );

        await completeConversion(
          conversionId,
          convertedFileKey,
          convertedFileUrl,
          mockConvertedBuffer.length
        );

        conversionProgress[conversionId] = {
          progress: 100,
          status: "completed" as const,
        };
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : "Unknown error";
        await failConversion(conversionId, errorMessage);
        conversionProgress[conversionId] = {
          progress: 0,
          status: "failed" as const,
        };
      }
    }
  }, 500);
}

export type AppRouter = typeof appRouter;
