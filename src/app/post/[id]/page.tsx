import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getPost, getPostsForSwiper } from "@/actions/posts";
import { SwipeableDetail } from "@/components/post/swipeable-detail";

interface Props {
  params: Promise<{ id: string }>;
}

async function PostContent({ id }: { id: string }) {
  const [postDetail, { posts, currentIndex }] = await Promise.all([
    getPost(id),
    getPostsForSwiper(id, 20),
  ]);

  if (!postDetail || posts.length === 0) {
    notFound();
  }

  return (
    <SwipeableDetail
      posts={posts}
      initialIndex={currentIndex}
      currentPostDetail={{
        comments: postDetail.comments.map(comment => ({
          id: comment.id,
          anonymousName: comment.anonymousName,
          content: comment.content,
          createdAt: comment.createdAt,
          replies: comment.replies?.map(reply => ({
            id: reply.id,
            anonymousName: reply.anonymousName,
            content: reply.content,
            createdAt: reply.createdAt,
          })),
        })),
      }}
    />
  );
}

function PostSkeleton() {
  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center gap-3">
          <div className="w-9 h-9 bg-zinc-200 dark:bg-zinc-800 rounded-full animate-pulse" />
          <div className="h-5 w-24 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
        </div>
      </header>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="space-y-4">
          <div className="h-5 w-32 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          <div className="h-4 w-20 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          <div className="space-y-2 mt-6">
            <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
            <div className="h-4 w-full bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
            <div className="h-4 w-3/4 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
          </div>
        </div>
      </div>
    </div>
  );
}

export default async function PostPage({ params }: Props) {
  const { id } = await params;

  return (
    <Suspense fallback={<PostSkeleton />}>
      <PostContent id={id} />
    </Suspense>
  );
}
