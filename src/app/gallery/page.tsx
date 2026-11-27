import { SiteShell } from "@/components/layout/SiteShell";
import { FullGalleryExplorer } from "@/components/sections/FullGalleryExplorer";
import { churchConfig } from "@/config/church.config";
import { getPublishedMedia } from "@/lib/data";

export default async function GalleryPage() {
  const media = await getPublishedMedia(500);
  const page = churchConfig.pages.gallery;

  return (
    <SiteShell>
      <FullGalleryExplorer
        title={page.title}
        subtitle={page.subtitle}
        media={media}
      />
    </SiteShell>
  );
}
