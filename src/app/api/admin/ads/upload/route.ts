import { NextResponse } from "next/server";
import { handleUpload, type HandleUploadBody } from "@vercel/blob/client";
import { getCurrentUser } from "@/lib/auth";
import {
  AD_VIDEO_ALLOWED_TYPES,
  AD_VIDEO_MAX_BYTES,
  isAllowedAdVideoFilename,
} from "@/lib/ad-video";

export const dynamic = "force-dynamic";

/**
 * Vercel Blob client-upload token endpoint (admin only).
 * Videos upload directly from the browser to Blob storage, so large files do
 * not go through the serverless function body limit.
 */
export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  const blobToken = process.env.BLOB_READ_WRITE_TOKEN?.trim();
  if (!blobToken) {
    return NextResponse.json(
      {
        error:
          "Video upload is not configured. Connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN) or paste a direct video URL.",
      },
      { status: 503 }
    );
  }

  let body: HandleUploadBody;
  try {
    body = (await request.json()) as HandleUploadBody;
  } catch {
    return NextResponse.json({ error: "Invalid upload request." }, { status: 400 });
  }

  try {
    const jsonResponse = await handleUpload({
      token: blobToken,
      body,
      request,
      onBeforeGenerateToken: async (pathname) => {
        const current = await getCurrentUser();
        if (!current || current.role !== "ADMIN") {
          throw new Error("Admin access required.");
        }
        if (!/^ads\/[A-Za-z0-9][A-Za-z0-9._-]*$/.test(pathname) || pathname.includes("..")) {
          throw new Error("Invalid upload path.");
        }
        if (!isAllowedAdVideoFilename(pathname)) {
          throw new Error("Unsupported video format. Use MP4, WebM, MOV or OGV.");
        }
        return {
          allowedContentTypes: AD_VIDEO_ALLOWED_TYPES,
          maximumSizeInBytes: AD_VIDEO_MAX_BYTES,
          addRandomSuffix: true,
        };
      },
    });
    return NextResponse.json(jsonResponse);
  } catch (error) {
    console.error("Ad video upload token failed", error);
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Upload failed." },
      { status: 400 }
    );
  }
}
