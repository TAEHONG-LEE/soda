"use client";

import { useState, useEffect, useCallback } from "react";
import { TopicTabs } from "@/components/layout/topic-tabs";
import { PostCard } from "@/components/post/post-card";
import { getPosts } from "@/actions/posts";
import type { Topic } from "@/types";

interface FeedClientProps {
  initialTopics: Topic[];
  initialPosts: Array<{
    id: string;
    anonymousName: string;
    content: string;
    viewCount: number;
    createdAt: Date;
    topic: {
      emoji: string;
      name: string;
    };
    _count: {
      comments: number;
    };
    reactions: Array<{
      reactionType: string;
      _count: number;
    }>;
  }>;
}

export function FeedClient({ initialTopics, initialPosts }: FeedClientProps) {
  const [selectedTopicId, setSelectedTopicId] = useState<string | null>(null);
  const [posts, setPosts] = useState(initialPosts);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [isLoading, setIsLoading] = useState(false);

  const loadPosts = useCallback(async (topicId: string | null, pageNum: number, reset: boolean = false) => {
    setIsLoading(true);
    try {
      const result = await getPosts(topicId, pageNum);
      if (reset) {
        setPosts(result.posts);
      } else {
        setPosts((prev) => [...prev, ...result.posts]);
      }
      setHasMore(result.hasMore);
    } catch (error) {
      console.error("Failed to load posts:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const handleTopicChange = (topicId: string | null) => {
    setSelectedTopicId(topicId);
    setPage(1);
    loadPosts(topicId, 1, true);
  };

  const handleLoadMore = () => {
    if (!isLoading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      loadPosts(selectedTopicId, nextPage, false);
    }
  };

  // 무한 스크롤
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop >=
        document.documentElement.offsetHeight - 500
      ) {
        handleLoadMore();
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, [page, hasMore, isLoading, selectedTopicId]);

  return (
    <>
      <TopicTabs
        topics={initialTopics}
        selectedTopicId={selectedTopicId}
        onSelectTopic={handleTopicChange}
      />

      <div className="max-w-2xl mx-auto px-4 py-6">
        {posts.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-zinc-500 dark:text-zinc-400 text-lg mb-2">
              아직 게시글이 없어요
            </p>
            <p className="text-zinc-400 dark:text-zinc-500 text-sm">
              첫 번째 이야기를 들려주세요!
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {posts.map((post) => (
              <PostCard key={post.id} post={post} />
            ))}
          </div>
        )}

        {isLoading && (
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {!hasMore && posts.length > 0 && (
          <p className="text-center text-zinc-400 py-8 text-sm">
            모든 게시글을 불러왔어요
          </p>
        )}
      </div>
    </>
  );
}
