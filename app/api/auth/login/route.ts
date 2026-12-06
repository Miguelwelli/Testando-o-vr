import { NextResponse } from "next/server";
import { ADMIN_COOKIE, checkPassword, createSessionToken, sessionCookieOptions } from "@/lib/auth";
import { apiError, readJson } from "@/lib/api";

export async function POST(request: Request) {
  const body = await readJson<{ password?: string }>(request);
  if (!body || !checkPassword(body.password)) {
    return apiError("Senha incorreta. Tente novamente.", 401);
  }
  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_COOKIE, createSessionToken(), sessionCookieOptions);
  return response;
}
