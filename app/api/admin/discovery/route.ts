import { NextResponse } from "next/server";
import { adminGuard, apiError, readJson } from "@/lib/api";
import { runDiscovery } from "@/lib/discovery";
import { updateDiscoverySettings } from "@/lib/store";

export async function POST() {
  const denied = await adminGuard();
  if (denied) return denied;
  try {
    const run = await runDiscovery("manual");
    return NextResponse.json({ run });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Falha ao executar o robô.", 500);
  }
}
