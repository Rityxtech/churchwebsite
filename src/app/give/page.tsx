import { SiteShell } from "@/components/layout/SiteShell";
import { GivingSection } from "@/components/sections/GivingSection";
import { churchConfig } from "@/config/church.config";
import { getActiveBankAccounts } from "@/lib/data";

export default async function GivePage() {
  const bankAccounts = await getActiveBankAccounts();
  const page = churchConfig.pages.give;

  return (
    <SiteShell>
      <GivingSection
        config={{
          id: "give-page",
          type: "giving",
          variant: page.variant,
          enabled: true,
          title: page.title,
          subtitle: page.subtitle,
          scriptureQuote: page.scriptureQuote,
        }}
        bankAccounts={bankAccounts}
      />
    </SiteShell>
  );
}
