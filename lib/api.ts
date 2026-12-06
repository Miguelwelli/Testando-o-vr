import { NextResponse } from "next/server";
import { requireAdmin } from "./auth";

export function apiError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function adminGuard() {
  try {
    await requireAdmin();
    return null;
  } catch {
    return apiError("Sessão expirada. Entre novamente no painel.", 401);
  }
}

export async function readJson<T>(request: Request): Promise<T | null> {
  try {
    return (await request.json()) as T;
  } catch {
    return null;
  }
}
