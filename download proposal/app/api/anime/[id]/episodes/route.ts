import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const { searchParams } = new URL(req.url);
  const seasonId = searchParams.get("seasonId");
  const page = parseInt(searchParams.get("page") || "1", 10);
  const limit = parseInt(searchParams.get("limit") || "50", 10);

  try {
    const where: any = { animeId: id };
    if (seasonId) where.seasonId = seasonId;

    const [episodes, total] = await Promise.all([
      prisma.episode.findMany({
        where,
        orderBy: { episodeNumber: "asc" },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          _count: { select: { videoSources: true } },
        },
      }),
      prisma.episode.count({ where }),
    ]);

    return NextResponse.json({
      episodes: episodes.map((ep) => ({
        ...ep,
        hasSources: ep._count.videoSources > 0,
        _count: undefined,
      })),
      pagination: { page, limit, total, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
