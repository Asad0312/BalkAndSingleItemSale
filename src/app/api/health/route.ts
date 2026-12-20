import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

/** Lightweight connectivity check for deployments (no secrets or counts exposed). */
export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return NextResponse.json({ ok: true, database: "connected" });
  } catch (error) {
    console.error("Health check failed", error);
    return NextResponse.json(
      { ok: false, database: "unreachable" },
      { status: 500 }
    );
  }
}
