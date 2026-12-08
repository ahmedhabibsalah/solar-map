import { NextResponse } from "next/server";

const LATENCY_MS = 250;

export async function json<T>(data: T | null, notFoundMessage: string) {
  await new Promise((r) => setTimeout(r, LATENCY_MS));
  if (data === null) {
    return NextResponse.json(
      { error: { code: "NOT_FOUND", message: notFoundMessage } },
      { status: 404 },
    );
  }
  return NextResponse.json(data);
}
