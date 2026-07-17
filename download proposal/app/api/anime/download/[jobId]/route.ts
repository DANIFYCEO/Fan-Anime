import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { existsSync, createReadStream } from "fs";
import { stat } from "fs/promises";

export async function GET(req: Request, { params }: { params: Promise<{ jobId: string }> }) {
  const { jobId } = await params;

  const job = await prisma.downloadJob.findUnique({ where: { id: jobId } });

  if (!job) {
    return NextResponse.json({ error: "Download job not found" }, { status: 404 });
  }

  if (job.status === "completed" && job.filePath) {
    if (existsSync(job.filePath)) {
      const fileStats = await stat(job.filePath);
      const fileName = `${job.animeTitle.replace(/[^a-zA-Z0-9]/g, "_")}_E${job.episodeNumber.toString().padStart(3, "0")}.${job.format}`;

      const file = createReadStream(job.filePath);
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
          "Content-Type": "video/mp4",
          "Content-Length": fileStats.size.toString(),
        },
      });
    }
  }

  return NextResponse.json({
    id: job.id,
    status: job.status,
    progress: job.progress,
    episodeNumber: job.episodeNumber,
    animeTitle: job.animeTitle,
    quality: job.quality,
    error: job.error,
  });
}
