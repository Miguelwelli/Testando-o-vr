import { NextResponse } from "next/server";
import { adminGuard } from "@/lib/api";
import { getStore } from "@/lib/store";

export async function GET() {
  const denied = await adminGuard();
  if (denied) return denied;
  const store = await getStore();
  return NextResponse.json(store);
}
