import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { AnimeMetadataService } from "@/services/anime-metadata";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;

  const isMalId = /^\d+$/.test(id);

  try {
    let anime;
    if (isMalId) {
      const malId = parseInt(id, 10);
      anime = await AnimeMetadataService.syncAnime(malId);
    } else {
      anime = await prisma.anime.findUnique({
        where: { id },
        include: { seasons: true, episodes: { orderBy: { episodeNumber: "asc" } } },
      });
      if (!anime) {
        return NextResponse.json({ error: "Anime not found" }, { status: 404 });
      }
    }

    const fullAnime = await prisma.anime.findUnique({
      where: { id: anime.id },
      include: {
        seasons: {
          orderBy: { seasonNumber: "asc" },
          include: { _count: { select: { episodes: true } } },
        },
        episodes: {
          orderBy: { episodeNumber: "asc" },
          take: 1,
        },
      },
    });

    if (!fullAnime) {
      return NextResponse.json({ error: "Anime not found" }, { status: 404 });
    }

    return NextResponse.json({
      ...fullAnime,
      seasons: fullAnime.seasons.map((s) => ({
        ...s,
        episodeCount: s._count.episodes,
        _count: undefined,
      })),
      episodes: undefined,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
