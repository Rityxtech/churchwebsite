import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { GroupBoard } from "@/components/forum/GroupBoard";
import { churchConfig } from "@/config/church.config";
import { getCurrentSession } from "@/lib/auth";
import { getForumGroupBySlug, getTopicsByGroup } from "@/lib/forum";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ groupSlug: string }>;
}): Promise<Metadata> {
  const { groupSlug } = await params;
  const group = await getForumGroupBySlug(groupSlug);
  if (!group) return { title: "Group Not Found" };
  return {
    title: `${group.name} | ${churchConfig.identity.name}`,
    description: group.description,
  };
}

async function GroupContent({ params }: { params: Promise<{ groupSlug: string }> }) {
  const { groupSlug } = await params;
  const group = await getForumGroupBySlug(groupSlug);
  if (!group) notFound();

  const [topics, session] = await Promise.all([
    getTopicsByGroup(group.id),
    getCurrentSession(),
  ]);

  return <GroupBoard group={group} topics={topics} session={session} />;
}

export default function GroupPage({
  params,
}: {
  params: Promise<{ groupSlug: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading group...</div>}>
        <GroupContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
