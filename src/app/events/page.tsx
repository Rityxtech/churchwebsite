import { SiteShell } from "@/components/layout/SiteShell";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { churchConfig } from "@/config/church.config";
import { getPublishedServices } from "@/lib/data";

export default async function EventsPage() {
  const services = await getPublishedServices();
  const page = churchConfig.pages.events;

  return (
    <SiteShell>
      <ServicesSection
        config={{
          id: "events-all",
          type: "services",
          variant: page.variant,
          enabled: true,
          title: page.title,
          subtitle: page.subtitle,
        }}
        services={services}
      />
    </SiteShell>
  );
}
