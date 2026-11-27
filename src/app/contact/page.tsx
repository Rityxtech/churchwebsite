import { SiteShell } from "@/components/layout/SiteShell";
import { ContactSection } from "@/components/sections/ContactSection";
import { LocationMapSection } from "@/components/sections/LocationMapSection";
import { churchConfig } from "@/config/church.config";

export default function ContactPage() {
  const { contact } = churchConfig.pages;

  return (
    <SiteShell>
      <ContactSection
        config={{
          id: "contact-page",
          type: "contact",
          variant: "split-form-info",
          enabled: true,
          title: contact.title,
          subtitle: contact.subtitle,
        }}
      />
      <LocationMapSection />
    </SiteShell>
  );
}
