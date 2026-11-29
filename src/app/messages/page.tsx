import { SiteShell } from "@/components/layout/SiteShell";
import { MessagesSection } from "@/components/sections/MessagesSection";
import { churchConfig } from "@/config/church.config";
import { getPublishedMessages } from "@/lib/data";

export default async function MessagesPage() {
  const messages = await getPublishedMessages(500);
  const page = churchConfig.pages.messages;

  return (
    <SiteShell>
      <MessagesSection
        config={{
          id: "messages-all",
          type: "messages",
          variant: page.variant,
          enabled: true,
          title: page.title,
          subtitle: page.subtitle,
          maxItems: 500,
        }}
        messages={messages}
      />
    </SiteShell>
  );
}
