import { NextResponse } from "next/server";
import { adminGuard, apiError, readJson } from "@/lib/api";
import { updateDiscoverySettings } from "@/lib/store";

export async function PATCH(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const body = await readJson<{ discoveryEnabled?: boolean; discoveryIntervalHours?: number }>(request);
  if (!body) return apiError("Dados inválidos.");
  const settings = await updateDiscoverySettings(body);
  return NextResponse.json({ settings });
}
