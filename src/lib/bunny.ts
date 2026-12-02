export function hasBunnyStorageConfigured(): boolean {
  return Boolean(
    process.env.BUNNY_STORAGE_ZONE && process.env.BUNNY_STORAGE_API_KEY
  );
}

export function hasBunnyStreamConfigured(): boolean {
  return Boolean(
    process.env.BUNNY_STREAM_LIBRARY_ID && process.env.BUNNY_STREAM_API_KEY
  );
}

export function resolveMediaUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl) || pathOrUrl.startsWith("/")) {
    return pathOrUrl;
  }
  const base = (
    process.env.NEXT_PUBLIC_MEDIA_BASE_URL || "https://media.rccgconnect.org"
  ).replace(/\/+$/, "");
  const cleanKey = pathOrUrl.replace(/^\/+/, "");
  return `${base}/${cleanKey}`;
}

export async function uploadToBunnyStorage({
  objectKey,
  file,
}: {
  objectKey: string;
  file: File;
}): Promise<{ url: string; key: string }> {
  const zone = process.env.BUNNY_STORAGE_ZONE;
  const apiKey = process.env.BUNNY_STORAGE_API_KEY;
  if (!zone || !apiKey) {
    throw new Error("Bunny Storage credentials are missing.");
  }

  const storageHost = (
    process.env.BUNNY_STORAGE_HOST || "storage.bunnycdn.com"
  ).replace(/^https?:\/\//, "");
  const cleanKey = objectKey.replace(/^\/+/, "");
  const uploadUrl = `https://${storageHost}/${encodeURIComponent(zone)}/${cleanKey}`;

  const buffer = await file.arrayBuffer();
  const res = await fetch(uploadUrl, {
    method: "PUT",
    headers: {
      AccessKey: apiKey,
      "Content-Type": file.type || "application/octet-stream",
    },
    body: buffer,
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(`Bunny Storage upload failed (${res.status}): ${errText}`);
  }

  return {
    key: cleanKey,
    url: resolveMediaUrl(cleanKey),
  };
}

export async function uploadToBunnyStream({
  title,
  file,
}: {
  title: string;
  file: File;
}): Promise<{
  videoId: string;
  hlsUrl: string;
  thumbnailUrl: string;
}> {
  const libraryId = process.env.BUNNY_STREAM_LIBRARY_ID;
  const apiKey = process.env.BUNNY_STREAM_API_KEY;
  if (!libraryId || !apiKey) {
    throw new Error("Bunny Stream credentials are missing.");
  }

  // 1. Create video object in Bunny Stream
  const createRes = await fetch(
    `https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos`,
    {
      method: "POST",
      headers: {
        AccessKey: apiKey,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    }
  );

  if (!createRes.ok) {
    const errText = await createRes.text().catch(() => "");
    throw new Error(`Bunny Stream create failed (${createRes.status}): ${errText}`);
  }

  const created = (await createRes.json()) as { guid: string };
  const videoId = created.guid;

  // 2. Upload binary video stream
  const buffer = await file.arrayBuffer();
  const uploadRes = await fetch(
    `https://video.bunnycdn.com/library/${encodeURIComponent(libraryId)}/videos/${encodeURIComponent(videoId)}`,
    {
      method: "PUT",
      headers: {
        AccessKey: apiKey,
        "Content-Type": "application/octet-stream",
      },
      body: buffer,
    }
  );

  if (!uploadRes.ok) {
    const errText = await uploadRes.text().catch(() => "");
    throw new Error(`Bunny Stream upload failed (${uploadRes.status}): ${errText}`);
  }

  const cdnHost = (
    process.env.BUNNY_STREAM_CDN_HOSTNAME || `vz-${libraryId}.b-cdn.net`
  ).replace(/^https?:\/\//, "");

  return {
    videoId,
    hlsUrl: `https://${cdnHost}/${videoId}/playlist.m3u8`,
    thumbnailUrl: `https://${cdnHost}/${videoId}/thumbnail.jpg`,
  };
}
