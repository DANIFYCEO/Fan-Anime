import { NextResponse } from "next/server";
import { AnimeDownloadEngine } from "@/services/anime-download";
import { prisma } from "@/lib/prisma";
import { existsSync, createReadStream } from "fs";
import { stat } from "fs/promises";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, animeId, seasonId, episodes, quality, format } = body;

    if (!userId || !animeId) {
      return NextResponse.json({ error: "userId and animeId required" }, { status: 400 });
    }

    const batch = await AnimeDownloadEngine.queueBatchDownload(
      userId,
      animeId,
      seasonId,
      episodes,
      quality,
      format
    );

    return NextResponse.json({ batch });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const batchId = searchParams.get("batchId");
  const userId = searchParams.get("userId");

  if (batchId) {
    const batch = await prisma.downloadBatch.findUnique({
      where: { id: batchId },
      include: { jobs: { include: { job: true } } },
    });

    if (!batch) {
      return NextResponse.json({ error: "Batch not found" }, { status: 404 });
    }

    if (batch.status === "completed" && batch.filePath && existsSync(batch.filePath)) {
      const fileStats = await stat(batch.filePath);
      const fileName = `${batch.title.replace(/[^a-zA-Z0-9]/g, "_")}.zip`;

      const file = createReadStream(batch.filePath);
      const stream = new ReadableStream({
        start(controller) {
          file.on("data", (chunk) => controller.enqueue(chunk));
          file.on("end", () => controller.close());
          file.on("error", (err) => controller.error(err));
        },
      });

      return new NextResponse(stream, {
        headers: {
          "Content-Disposition": `attachment; filename="${fileName}"`,
          "Content-Type": "application/zip",
          "Content-Length": fileStats.size.toString(),
        },
      });
    }

    return NextResponse.json({
      id: batch.id,
      title: batch.title,
      status: batch.status,
      totalEpisodes: batch.totalEpisodes,
      completedEpisodes: batch.completedEpisodes,
      progress: batch.totalEpisodes > 0
        ? Math.round((batch.completedEpisodes / batch.totalEpisodes) * 100)
        : 0,
      jobs: batch.jobs.map((bj) => ({
        id: bj.job.id,
        episodeNumber: bj.job.episodeNumber,
        episodeTitle: bj.job.episodeTitle,
        status: bj.job.status,
        progress: bj.job.progress,
      })),
    });
  }

  if (userId) {
    const batches = await prisma.downloadBatch.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

    return NextResponse.json({ batches });
  }

  return NextResponse.json({ error: "batchId or userId required" }, { status: 400 });
}
