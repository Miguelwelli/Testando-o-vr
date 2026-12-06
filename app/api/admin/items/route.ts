import { NextResponse } from "next/server";
import { adminGuard, apiError, readJson } from "@/lib/api";
import { createItem } from "@/lib/store";
import type { ItemInput } from "@/lib/types";

export async function POST(request: Request) {
  const denied = await adminGuard();
  if (denied) return denied;
  const body = await readJson<ItemInput>(request);
  if (!body) return apiError("Dados inválidos.");
  try {
    const item = await createItem(body);
    return NextResponse.json({ item }, { status: 201 });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Não foi possível salvar.", 500);
  }
}
