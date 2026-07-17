import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ episodeId: string }> }) {
  const { episodeId } = await params;

  try {
    const episode = await prisma.episode.findUnique({
      where: { id: episodeId },
      include: {
        anime: { select: { id: true, title: true, malId: true } },
        season: { select: { id: true, seasonNumber: true, title: true } },
      },
    });

    if (!episode) {
      return NextResponse.json({ error: "Episode not found" }, { status: 404 });
    }

    return NextResponse.json(episode);
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
