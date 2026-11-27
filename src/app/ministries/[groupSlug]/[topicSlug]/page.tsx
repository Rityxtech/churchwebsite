import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/layout/SiteShell";
import { TopicThread } from "@/components/forum/TopicThread";
import { churchConfig } from "@/config/church.config";
import { getCurrentSession } from "@/lib/auth";
import { getTopicWithReplies } from "@/lib/forum";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ groupSlug: string; topicSlug: string }>;
}): Promise<Metadata> {
  const { groupSlug, topicSlug } = await params;
  const result = await getTopicWithReplies(groupSlug, topicSlug);
  if (!result) return { title: "Topic Not Found" };
  return {
    title: `${result.topic.title} — ${result.group.name} | ${churchConfig.identity.name}`,
    description: result.topic.body.slice(0, 155),
  };
}

async function TopicContent({
  params,
}: {
  params: Promise<{ groupSlug: string; topicSlug: string }>;
}) {
  const { groupSlug, topicSlug } = await params;
  const [result, session] = await Promise.all([
    getTopicWithReplies(groupSlug, topicSlug),
    getCurrentSession(),
  ]);

  if (!result) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "DiscussionForumPosting",
    headline: result.topic.title,
    text: result.topic.body,
    datePublished: new Date(result.topic.createdAt).toISOString(),
    author: {
      "@type": "Person",
      name: result.topic.authorName,
    },
    commentCount: result.replies.length,
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <TopicThread
        group={result.group}
        topic={result.topic}
        replies={result.replies}
        session={session}
      />
    </>
  );
}

export default function TopicPage({
  params,
}: {
  params: Promise<{ groupSlug: string; topicSlug: string }>;
}) {
  return (
    <SiteShell>
      <Suspense fallback={<div className="py-16 text-center text-sm">Loading discussion...</div>}>
        <TopicContent params={params} />
      </Suspense>
    </SiteShell>
  );
}
