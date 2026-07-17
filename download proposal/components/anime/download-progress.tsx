"use client";

import { useEffect } from "react";
import { cn } from "@/lib/utils";
import { useAnimeStore } from "@/store/anime-store";
import { useSocket } from "@/lib/socket";
import type { DownloadProgress, BatchProgress } from "@/types";

export function DownloadProgressOverlay() {
  const { activeDownloads, activeBatchId, updateDownloadProgress, setActiveBatchId } =
    useAnimeStore();
  const socket = useSocket();

  useEffect(() => {
    if (!socket) return;

    const onProgress = (data: DownloadProgress) => {
      updateDownloadProgress(data.jobId, data.progress, data.status);
    };

    const onComplete = (data: { jobId: string; filePath: string }) => {
      updateDownloadProgress(data.jobId, 100, "completed");
    };

    const onBatchComplete = () => {
      setActiveBatchId(null);
    };

    socket.on("downloadProgress", onProgress);
    socket.on("downloadComplete", onComplete);
    socket.on("batchComplete", onBatchComplete);

    return () => {
      socket.off("downloadProgress", onProgress);
      socket.off("downloadComplete", onComplete);
      socket.off("batchComplete", onBatchComplete);
    };
  }, [socket, updateDownloadProgress, setActiveBatchId]);

  if (activeDownloads.length === 0 && !activeBatchId) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full">
      {activeBatchId && (
        <div className="rounded-xl border border-brand-500/30 bg-surface-900 backdrop-blur-xl p-3 shadow-xl">
          <p className="text-sm font-medium text-white">Batch Download</p>
          <div className="mt-2 h-1.5 rounded-full bg-surface-700 overflow-hidden">
            <div
              className="h-full rounded-full bg-brand-500 transition-all"
              style={{ width: "0%" }}
            />
          </div>
        </div>
      )}

      {activeDownloads.slice(0, 3).map((job) => (
        <div
          key={job.id}
          className={cn(
            "rounded-xl border border-glass-border bg-surface-900 backdrop-blur-xl p-3 shadow-xl",
            job.status === "completed" && "border-green-500/30",
            job.status === "failed" && "border-red-500/30"
          )}
        >
          <div className="flex items-center justify-between mb-1">
            <p className="text-sm font-medium text-white truncate flex-1">
              E{job.episodeNumber} - {job.animeTitle}
            </p>
            <span
              className={cn(
                "text-xs ml-2",
                job.status === "downloading" && "text-brand-400",
                job.status === "completed" && "text-green-400",
                job.status === "failed" && "text-red-400",
                job.status === "queued" && "text-surface-400"
              )}
            >
              {job.status === "downloading" && `${job.progress}%`}
              {job.status === "completed" && "Done"}
              {job.status === "failed" && "Failed"}
              {job.status === "queued" && "Queued"}
            </span>
          </div>
          <div className="h-1 rounded-full bg-surface-700 overflow-hidden">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-500",
                job.status === "completed"
                  ? "bg-green-500"
                  : job.status === "failed"
                  ? "bg-red-500"
                  : "bg-brand-500"
              )}
              style={{ width: `${job.progress}%` }}
            />
          </div>
        </div>
      ))}
    </div>
  );
}
