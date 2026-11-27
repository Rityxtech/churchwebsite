import { churchConfig } from "@/config/church.config";
import { SiteShell } from "@/components/layout/SiteShell";
import { SectionRenderer } from "@/components/sections/SectionRenderer";
import {
  getActiveBankAccounts,
  getPublishedMedia,
  getPublishedMessages,
  getPublishedSermons,
  getPublishedServices,
} from "@/lib/data";

export default async function HomePage() {
  const [sermons, services, messages, media, bankAccounts] = await Promise.all([
    getPublishedSermons(12),
    getPublishedServices(),
    getPublishedMessages(6),
    getPublishedMedia(12),
    getActiveBankAccounts(),
  ]);

  const data = { sermons, services, messages, media, bankAccounts };

  return (
    <SiteShell>
      {churchConfig.homeSections.map((section) => (
        <SectionRenderer key={section.id} section={section} data={data} />
      ))}
    </SiteShell>
  );
}
