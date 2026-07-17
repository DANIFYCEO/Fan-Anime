import "server-only";
import { prisma } from "@/lib/prisma";
import { getIO } from "@/lib/socket-server";
import { execSync, exec } from "child_process";
import { createWriteStream, existsSync, mkdirSync, unlinkSync } from "fs";
import { join } from "path";
import { promisify } from "util";

const execAsync = promisify(exec);
const DOWNLOAD_DIR = join(process.cwd(), "downloads");

export class AnimeDownloadEngine {
  static async queueDownload(
    userId: string,
    episodeId: string,
    quality = "720p",
    format = "mp4"
  ) {
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
      include: { anime: true, videoSources: true },
    });
    if (!episode) throw new Error("Episode not found");

    const source = episode.videoSources.find((s) => s.quality === quality) || episode.videoSources[0];
    if (!source) throw new Error("No video source available");

    const job = await prisma.downloadJob.create({
      data: {
        userId,
        episodeId,
        animeId: episode.animeId,
        animeTitle: episode.anime.title,
        episodeTitle: episode.title,
        episodeNumber: episode.episodeNumber,
        quality,
        status: "queued",
        format,
      },
    });

    this.processJob(job.id, source.url, episode.episodeNumber, episode.anime.title).catch(console.error);

    return job;
  }

  static async queueBatchDownload(
    userId: string,
    animeId: string,
    seasonId?: string,
    episodes?: number[],
    quality = "720p",
    format = "mp4"
  ) {
    const anime = await prisma.anime.findUnique({ where: { id: animeId } });
    if (!anime) throw new Error("Anime not found");

    const where: any = { animeId };
    if (seasonId) where.seasonId = seasonId;
    if (episodes) where.episodeNumber = { in: episodes };

    const episodeList = await prisma.episode.findMany({
      where,
      include: { videoSources: true },
      orderBy: { episodeNumber: "asc" },
    });

    if (episodeList.length === 0) throw new Error("No episodes found");

    const batch = await prisma.downloadBatch.create({
      data: {
        userId,
        title: anime.title,
        totalEpisodes: episodeList.length,
        status: "queued",
        format: "zip",
      },
    });

    const jobIds: string[] = [];

    for (const ep of episodeList) {
      const source = ep.videoSources.find((s) => s.quality === quality) || ep.videoSources[0];
      if (!source) continue;

      const job = await prisma.downloadJob.create({
        data: {
          userId,
          episodeId: ep.id,
          animeId,
          animeTitle: anime.title,
          episodeTitle: ep.title,
          episodeNumber: ep.episodeNumber,
          quality,
          status: "queued",
          format,
        },
      });

      jobIds.push(job.id);

      await prisma.downloadBatchJob.create({
        data: { batchId: batch.id, jobId: job.id },
      });
    }

    this.processBatch(batch.id, userId).catch(console.error);

    return batch;
  }

  private static async processJob(
    jobId: string,
    sourceUrl: string,
    episodeNumber: number,
    animeTitle: string
  ) {
    const safeName = animeTitle.replace(/[^a-zA-Z0-9]/g, "_");
    const episodeDir = join(DOWNLOAD_DIR, safeName);
    if (!existsSync(episodeDir)) mkdirSync(episodeDir, { recursive: true });

    const outputPath = join(episodeDir, `Episode_${episodeNumber.toString().padStart(3, "0")}.mp4`);

    await prisma.downloadJob.update({
      where: { id: jobId },
      data: { status: "downloading", progress: 0 },
    });

    this.emitProgress(jobId, 0, "downloading");

    try {
      if (sourceUrl.includes(".m3u8")) {
        await this.downloadHLS(sourceUrl, outputPath, (progress) => {
          this.emitProgress(jobId, progress, "downloading");
          prisma.downloadJob
            .update({ where: { id: jobId }, data: { progress } })
            .catch(() => {});
        });
      } else {
        await this.downloadDirect(sourceUrl, outputPath, (progress) => {
          this.emitProgress(jobId, progress, "downloading");
          prisma.downloadJob
            .update({ where: { id: jobId }, data: { progress } })
            .catch(() => {});
        });
      }

      const stats = execSync(`ls -l "${outputPath}" 2>nul || echo "0"`, { encoding: "utf8" });

      await prisma.downloadJob.update({
        where: { id: jobId },
        data: {
          status: "completed",
          progress: 100,
          filePath: outputPath,
        },
      });

      this.emitProgress(jobId, 100, "completed");
      const io = getIO();
      io?.emit("downloadComplete", { jobId, filePath: outputPath });
    } catch (err: any) {
      await prisma.downloadJob.update({
        where: { id: jobId },
        data: { status: "failed", error: err.message },
      });
      this.emitProgress(jobId, 0, "failed");
    }
  }

  private static async processBatch(batchId: string, userId: string) {
    await prisma.downloadBatch.update({
      where: { id: batchId },
      data: { status: "downloading" },
    });

    const batch = await prisma.downloadBatch.findUnique({
      where: { id: batchId },
      include: { jobs: { include: { job: true } } },
    });
    if (!batch) return;

    const jobs = batch.jobs
      .map((bj) => bj.job)
      .sort((a, b) => a.episodeNumber - b.episodeNumber);

    const io = getIO();
    let completed = 0;

    for (const job of jobs) {
      this.emitBatchProgress(batchId, jobs.length, completed, jobs.find((j) => j.id === job.id)?.episodeTitle || null);

      const episode = await prisma.episode.findUnique({
        where: { id: job.episodeId },
        include: { videoSources: true },
      });
      if (!episode) continue;

      const source = episode.videoSources.find((s) => s.quality === job.quality) || episode.videoSources[0];
      if (!source) continue;

      await this.processJob(job.id, source.url, job.episodeNumber, job.animeTitle);
      completed++;
    }

    const animeDir = join(DOWNLOAD_DIR, batch.title.replace(/[^a-zA-Z0-9]/g, "_"));
    const zipPath = join(DOWNLOAD_DIR, `${batch.title.replace(/[^a-zA-Z0-9]/g, "_")}.zip`);

    try {
      await execAsync(
        `powershell -Command "Compress-Archive -Path '${animeDir}\\*' -DestinationPath '${zipPath}' -Force"`
      );
    } catch {
      try {
        await execAsync(`zip -r "${zipPath}" "${animeDir}"`);
      } catch {}
    }

    await prisma.downloadBatch.update({
      where: { id: batchId },
      data: {
        status: "completed",
        completedEpisodes: completed,
        filePath: zipPath,
      },
    });

    io?.emit("batchComplete", { batchId, filePath: zipPath });
  }

  private static downloadHLS(
    m3u8Url: string,
    outputPath: string,
    onProgress: (pct: number) => void
  ): Promise<void> {
    return new Promise((resolve, reject) => {
      const proc = exec(
        `ffmpeg -i "${m3u8Url}" -c copy -bsf:a aac_adtstoasc "${outputPath}" -progress pipe:1 -y`,
        { maxBuffer: 1024 * 1024 * 100 },
        (err) => {
          if (err && !err.message.includes("Exiting normally")) {
            reject(err);
          } else {
            resolve();
          }
        }
      );

      let lastTime = "";
      proc.stderr?.on("data", (data: string) => {
        const match = data.toString().match(/time=(\d+:\d+:\d+\.\d+)/);
        if (match) lastTime = match[1];
      });

      proc.stdout?.on("data", (data: string) => {
        const out = data.toString();
        const durationMatch = out.match(/duration=(\d+\.?\d*)/);
        const timeMatch = out.match(/out_time_us=(\d+)/);

        if (durationMatch && timeMatch) {
          const total = parseFloat(durationMatch[1]);
          const current = parseFloat(timeMatch[1]) / 1_000_000;
          if (total > 0) {
            onProgress(Math.min(Math.round((current / total) * 100), 99));
          }
        }
      });
    });
  }

  private static async downloadDirect(
    url: string,
    outputPath: string,
    onProgress: (pct: number) => void
  ): Promise<void> {
    const response = await fetch(url);
    if (!response.ok) throw new Error(`Download failed: ${response.status}`);
    const total = parseInt(response.headers.get("content-length") || "0", 10);
    let received = 0;

    const writer = createWriteStream(outputPath);
    const reader = response.body?.getReader();

    if (!reader) throw new Error("No response body");

    const pump = async () => {
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        received += value.length;
        writer.write(Buffer.from(value));
        if (total > 0) {
          onProgress(Math.round((received / total) * 100));
        }
      }
      writer.end();
    };

    await pump();
  }

  private static emitProgress(
    jobId: string,
    progress: number,
    status: string
  ) {
    const io = getIO();
    io?.emit("downloadProgress", { jobId, progress, status });
  }

  private static emitBatchProgress(
    batchId: string,
    total: number,
    completed: number,
    currentEpisode: string | null
  ) {
    const io = getIO();
    io?.emit("batchProgress", {
      batchId,
      total,
      completed,
      progress: total > 0 ? Math.round((completed / total) * 100) : 0,
      status: completed < total ? "downloading" : "archiving",
      currentEpisode,
    });
  }
}
