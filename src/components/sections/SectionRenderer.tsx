import type { SectionConfig } from "@/config/church.config";
import type {
  BankAccountRecord,
  MediaRecord,
  MessageRecord,
  SermonRecord,
  ServiceRecord,
} from "@/lib/data";
import { HeroSection } from "./HeroSection";
import { ServicesSection } from "./ServicesSection";
import { SermonsSection } from "./SermonsSection";
import { MessagesSection } from "./MessagesSection";
import { GallerySection } from "./GallerySection";
import { GivingSection } from "./GivingSection";
import { PastorSection } from "./PastorSection";
import { ContactSection } from "./ContactSection";
import { QuickTilesSection } from "./QuickTilesSection";

export interface PageContentBundle {
  sermons: SermonRecord[];
  services: ServiceRecord[];
  messages: MessageRecord[];
  media: MediaRecord[];
  bankAccounts: BankAccountRecord[];
}

export function SectionRenderer({
  section,
  data,
}: {
  section: SectionConfig;
  data: PageContentBundle;
}) {
  if (!section.enabled) return null;

  switch (section.type) {
    case "hero":
      return <HeroSection config={section} />;
    case "services":
      return <ServicesSection config={section} services={data.services} />;
    case "sermons":
      return <SermonsSection config={section} sermons={data.sermons} />;
    case "messages":
      return <MessagesSection config={section} messages={data.messages} />;
    case "gallery":
      return <GallerySection config={section} media={data.media} />;
    case "giving":
      return <GivingSection config={section} bankAccounts={data.bankAccounts} />;
    case "pastor":
      return <PastorSection config={section} />;
    case "quickTiles":
      return <QuickTilesSection config={section} />;
    case "contact":
      return <ContactSection config={section} />;
  }
}
