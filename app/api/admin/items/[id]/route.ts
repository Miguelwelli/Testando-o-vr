import { NextResponse } from "next/server";
import { adminGuard, apiError, readJson } from "@/lib/api";
import { deleteItem, updateItem } from "@/lib/store";
import type { ItemInput, ItemStatus } from "@/lib/types";

type Context = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Context) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  const body = await readJson<Partial<ItemInput> & { status?: ItemStatus }>(request);
  if (!body) return apiError("Dados inválidos.");
  try {
    const item = await updateItem(id, body);
    if (!item) return apiError("Item não encontrado.", 404);
    return NextResponse.json({ item });
  } catch (error) {
    return apiError(error instanceof Error ? error.message : "Não foi possível atualizar.", 500);
  }
}

export async function DELETE(_request: Request, { params }: Context) {
  const denied = await adminGuard();
  if (denied) return denied;
  const { id } = await params;
  const removed = await deleteItem(id);
  if (!removed) return apiError("Item não encontrado.", 404);
  return NextResponse.json({ ok: true });
}
