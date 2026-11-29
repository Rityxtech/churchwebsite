import { SiteShell } from "@/components/layout/SiteShell";
import { EventsExplorer } from "@/components/sections/EventsExplorer";
import { churchConfig } from "@/config/church.config";
import { getPublishedServices } from "@/lib/data";

export default async function EventsPage() {
  const services = await getPublishedServices();
  const page = churchConfig.pages.events;

  return (
    <SiteShell>
      <EventsExplorer
        title={page.title}
        subtitle={page.subtitle}
        services={services}
      />
    </SiteShell>
  );
}
