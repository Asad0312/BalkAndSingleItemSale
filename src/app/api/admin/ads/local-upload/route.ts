import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import {
  AD_VIDEO_LOCAL_PREFIX,
  AD_VIDEO_MAX_BYTES,
  AD_VIDEO_MIME_EXTENSIONS,
  resolveAdVideoMime,
} from "@/lib/ad-video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Local-development video upload fallback. Production (Vercel) uses Blob
 * storage through /api/admin/ads/upload instead; files stored on a serverless
 * filesystem would not persist.
 */
export async function POST(request: Request) {
  if (process.env.NODE_ENV === "production") {
    return NextResponse.json(
      { error: "Local uploads are disabled in production. Use a direct video URL." },
      { status: 403 }
    );
  }

  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const form = await request.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Choose a video file." }, { status: 400 });
  }
  const mime = resolveAdVideoMime(file.name, file.type);
  if (!mime) {
    return NextResponse.json(
      { error: "Unsupported video format. Use MP4, WebM, MOV or OGV." },
      { status: 400 }
    );
  }
  if (file.size <= 0 || file.size > AD_VIDEO_MAX_BYTES) {
    return NextResponse.json({ error: "Video must be 100 MB or smaller." }, { status: 400 });
  }

  const ext = AD_VIDEO_MIME_EXTENSIONS[mime] ?? "mp4";
  const dir = path.join(process.cwd(), ".local-uploads", "ads");
  const filename = `${Date.now()}-${randomUUID()}.${ext}`;

  try {
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, filename), Buffer.from(await file.arrayBuffer()));
  } catch (error) {
    console.error("Local ad video upload failed", error);
    return NextResponse.json({ error: "Could not save the video." }, { status: 500 });
  }

  return NextResponse.json({ url: `${AD_VIDEO_LOCAL_PREFIX}${filename}` });
}
