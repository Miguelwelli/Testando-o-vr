import { NextResponse } from "next/server";
import { getPublishedItems } from "@/lib/store";

export async function GET() {
  const items = await getPublishedItems();
  return NextResponse.json({ items });
}
