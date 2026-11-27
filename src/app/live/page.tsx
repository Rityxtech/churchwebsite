import { SiteShell } from "@/components/layout/SiteShell";
import { LiveStreamHub } from "@/components/sections/LiveStreamHub";
import { ServicesSection } from "@/components/sections/ServicesSection";
import { getPublishedServices } from "@/lib/data";

export default async function LivePage() {
  const services = await getPublishedServices();

  return (
    <SiteShell>
      <LiveStreamHub />
      <ServicesSection
        config={{
          id: "live-services",
          type: "services",
          variant: "compact-banner",
          enabled: true,
          title: "Broadcast & Service Times",
          subtitle: "Tune in live during any of our weekly gatherings.",
        }}
        services={services}
      />
    </SiteShell>
  );
}
