import { NextResponse } from "next/server";
import { AnimeSourceResolver } from "@/services/anime-source";

export async function GET(req: Request, { params }: { params: Promise<{ episodeId: string }> }) {
  const { episodeId } = await params;
  const { searchParams } = new URL(req.url);
  const refresh = searchParams.get("refresh") === "true";

  try {
    const sources = refresh
      ? await AnimeSourceResolver.refreshSources(episodeId)
      : await AnimeSourceResolver.resolveSources(episodeId);

    return NextResponse.json({ sources });
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
