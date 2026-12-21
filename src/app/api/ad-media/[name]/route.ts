import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import path from "node:path";
import { Readable } from "node:stream";
import { videoMimeForFilename } from "@/lib/ad-video";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Serves locally uploaded ad videos (development only) with byte-range support. */
export async function GET(
  request: Request,
  { params }: { params: Promise<{ name: string }> }
) {
  const { name } = await params;
  if (!/^[A-Za-z0-9._-]+$/.test(name)) {
    return new Response("Not found", { status: 404 });
  }

  const filePath = path.join(process.cwd(), ".local-uploads", "ads", name);
  const fileStat = await stat(filePath).catch(() => null);
  if (!fileStat || !fileStat.isFile()) {
    return new Response("Not found", { status: 404 });
  }

  const contentType = videoMimeForFilename(name);
  const baseHeaders = {
    "Content-Type": contentType,
    "Accept-Ranges": "bytes",
    "Cache-Control": "public, max-age=3600",
  };

  const range = request.headers.get("range");
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range.trim());
    if (match) {
      let start = match[1] ? Number(match[1]) : 0;
      let end = match[2] ? Number(match[2]) : fileStat.size - 1;
      if (!match[1] && match[2]) {
        const suffix = Number(match[2]);
        start = Math.max(0, fileStat.size - suffix);
        end = fileStat.size - 1;
      }
      if (Number.isFinite(start) && Number.isFinite(end)) {
        start = Math.max(0, Math.min(start, fileStat.size - 1));
        end = Math.max(start, Math.min(end, fileStat.size - 1));
        const stream = Readable.toWeb(
          createReadStream(filePath, { start, end })
        ) as ReadableStream;
        return new Response(stream, {
          status: 206,
          headers: {
            ...baseHeaders,
            "Content-Range": `bytes ${start}-${end}/${fileStat.size}`,
            "Content-Length": String(end - start + 1),
          },
        });
      }
    }
  }

  const stream = Readable.toWeb(createReadStream(filePath)) as ReadableStream;
  return new Response(stream, {
    headers: { ...baseHeaders, "Content-Length": String(fileStat.size) },
  });
}
