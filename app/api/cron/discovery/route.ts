import { NextResponse } from "next/server";
import { runDiscovery } from "@/lib/discovery";
import { getStore } from "@/lib/store";

export const dynamic = "force-dynamic";
export const maxDuration = 60;

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET;
  const authorization = request.headers.get("authorization");

  if (!secret || authorization !== `Bearer ${secret}`) {
    return NextResponse.json({ error: "Não autorizado." }, { status: 401 });
  }

  const store = await getStore();
  if (!store.settings.discoveryEnabled) {
    return NextResponse.json({ ok: true, skipped: true, message: "Robô desativado no painel." });
  }

  const run = await runDiscovery("automatic");
  return NextResponse.json({ ok: true, run });
}
