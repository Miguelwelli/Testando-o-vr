import { NextResponse } from "next/server";
import { getItemById, incrementDownloads } from "@/lib/store";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const item = await getItemById(id);
  if (!item || item.status !== "published" || !item.downloadUrl) {
    return NextResponse.json({ error: "Download não disponível." }, { status: 404 });
  }
  await incrementDownloads(id);
  return NextResponse.json({ ok: true });
}
