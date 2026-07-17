import { NextResponse } from "next/server";
import { AnimeDownloadEngine } from "@/services/anime-download";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userId, episodeId, quality, format } = body;

    if (!userId || !episodeId) {
      return NextResponse.json({ error: "userId and episodeId required" }, { status: 400 });
    }

    const job = await AnimeDownloadEngine.queueDownload(userId, episodeId, quality, format);
    return NextResponse.json({ job });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const userId = searchParams.get("userId");

  if (!userId) {
    return NextResponse.json({ error: "userId required" }, { status: 400 });
  }

  try {
    const jobs = await prisma.downloadJob.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
      take: 50,
    });

    return NextResponse.json({ jobs });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
