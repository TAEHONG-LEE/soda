import { Suspense } from "react";
import { getTopics, seedTopics } from "@/actions/topics";
import { getPosts } from "@/actions/posts";
import { FeedClient } from "@/components/feed/feed-client";

export const dynamic = "force-dynamic";

async function FeedContent() {
  // 첫 실행 시 기본 주제 시드
  try {
    await seedTopics();
  } catch (error) {
    console.error("Failed to seed topics:", error);
  }

  const [topics, { posts }] = await Promise.all([
    getTopics(),
    getPosts(null, 1),
  ]);

  return <FeedClient initialTopics={topics} initialPosts={posts} />;
}

function FeedSkeleton() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex gap-2 mb-6 overflow-hidden">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="h-10 w-24 bg-zinc-200 dark:bg-zinc-800 rounded-full animate-pulse flex-shrink-0"
          />
        ))}
      </div>
      <div className="space-y-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800"
          >
            <div className="h-4 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-3" />
            <div className="h-3 w-16 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse mb-3" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
              <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  return (
    <Suspense fallback={<FeedSkeleton />}>
      <FeedContent />
    </Suspense>
  );
}
