import { SiteShell } from "@/components/layout/SiteShell";
import { SermonLibrary } from "@/components/sections/SermonLibrary";
import { churchConfig } from "@/config/church.config";
import { getPublishedSermons } from "@/lib/data";

export default async function SermonsPage() {
  const sermons = await getPublishedSermons(100);
  const page = churchConfig.pages.sermons;

  return (
    <SiteShell>
      <SermonLibrary
        title={page.title}
        subtitle={page.subtitle}
        sermons={sermons}
      />
    </SiteShell>
  );
}
