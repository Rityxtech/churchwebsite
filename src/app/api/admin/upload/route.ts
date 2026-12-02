import { NextResponse } from "next/server";
import { put } from "@vercel/blob";
import { requireSession } from "@/lib/auth";
import {
  hasBunnyStorageConfigured,
  hasBunnyStreamConfigured,
  uploadToBunnyStorage,
  uploadToBunnyStream,
} from "@/lib/bunny";

const ALLOWED_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "audio/mpeg",
  "audio/mp4",
  "application/pdf",
]);

const MAX_BYTES = 100 * 1024 * 1024; // 100 MB

export async function POST(request: Request) {
  try {
    await requireSession(["PASTOR_ADMIN", "CHURCH_WORKER"]);
  } catch {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const mode = String(formData.get("mode") || "storage");
    const title = String(formData.get("title") || "").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file provided." }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { error: `Unsupported file type: ${file.type}` },
        { status: 400 }
      );
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json(
        { error: "File exceeds 100 MB limit." },
        { status: 400 }
      );
    }

    // 1. Bunny.net Stream (HLS adaptive video for Reels & Sermons)
    if (
      (mode === "stream" || file.type.startsWith("video/")) &&
      hasBunnyStreamConfigured()
    ) {
      const stream = await uploadToBunnyStream({
        title: title || file.name,
        file,
      });
      return NextResponse.json({
        provider: "bunny-stream",
        url: stream.hlsUrl,
        hlsUrl: stream.hlsUrl,
        thumbnailUrl: stream.thumbnailUrl,
        videoId: stream.videoId,
      });
    }

    const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
    const objectKey = `church-media/${Date.now()}-${safeName}`;

    // 2. Bunny.net Storage (images, audio, PDFs, or raw MP4 fallback)
    if (hasBunnyStorageConfigured()) {
      const stored = await uploadToBunnyStorage({ objectKey, file });
      return NextResponse.json({
        provider: "bunny-storage",
        url: stored.url,
        pathname: stored.key,
      });
    }

    // 3. Vercel Blob fallback
    if (process.env.BLOB_READ_WRITE_TOKEN) {
      const blob = await put(objectKey, file, { access: "public" });
      return NextResponse.json({
        provider: "vercel-blob",
        url: blob.url,
        pathname: blob.pathname,
      });
    }

    return NextResponse.json(
      {
        error:
          "No media storage configured. Set BUNNY_STORAGE_ZONE & BUNNY_STORAGE_API_KEY (or BLOB_READ_WRITE_TOKEN).",
      },
      { status: 503 }
    );
  } catch (error) {
    console.error("Media upload error:", error);
    return NextResponse.json({ error: "Upload failed." }, { status: 500 });
  }
}
