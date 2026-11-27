import { Suspense } from "react";
import { SiteShell } from "@/components/layout/SiteShell";
import { MinistriesHub } from "@/components/forum/MinistriesHub";
import { churchConfig } from "@/config/church.config";
import { getCurrentSession } from "@/lib/auth";
import { getForumGroups, getRecentForumTopics } from "@/lib/forum";

async function MinistriesContent() {
  const [groups, recentTopics, session] = await Promise.all([
    getForumGroups(),
    getRecentForumTopics(10),
    getCurrentSession(),
  ]);

  const { ministries } = churchConfig.pages;

  return (
    <MinistriesHub
      title={ministries.title}
      subtitle={ministries.subtitle}
      groups={groups}
      recentTopics={recentTopics}
      session={session}
    />
  );
}

export default function MinistriesPage() {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading community forum...</div>}>
        <MinistriesContent />
      </Suspense>
    </SiteShell>
  );
}
