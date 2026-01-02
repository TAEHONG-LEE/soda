"use client";

import Link from "next/link";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { formatDate } from "@/lib/utils";
import { REACTION_EMOJI, type ReactionType } from "@/types";
import { MessageCircle, Eye } from "lucide-react";

interface PostCardProps {
  post: {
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
  };
}

export function PostCard({ post }: PostCardProps) {
  const totalReactions = post.reactions.reduce(
    (sum, r) => sum + r._count,
    0
  );

  return (
    <Link href={`/post/${post.id}`}>
      <Card className="hover:border-green-500/50 cursor-pointer">
        <CardContent className="pt-4">
          <div className="flex items-center gap-2 mb-2">
            <span className="text-lg">{post.topic.emoji}</span>
            <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
              {post.topic.name}
            </span>
          </div>

          <p className="text-zinc-600 dark:text-zinc-400 text-xs mb-2">
            {post.anonymousName}
          </p>

          <p className="text-zinc-900 dark:text-white line-clamp-3 whitespace-pre-wrap">
            {post.content}
          </p>
        </CardContent>

        <CardFooter className="flex items-center justify-between text-sm text-zinc-500">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              {post.reactions.slice(0, 4).map((reaction) => (
                <span key={reaction.reactionType} className="flex items-center gap-0.5">
                  <span>{REACTION_EMOJI[reaction.reactionType as ReactionType]}</span>
                  <span className="text-xs">{reaction._count}</span>
                </span>
              ))}
              {post.reactions.length === 0 && (
                <span className="text-xs text-zinc-400">반응 0</span>
              )}
            </div>

            <div className="flex items-center gap-1">
              <MessageCircle className="w-4 h-4" />
              <span>{post._count.comments}</span>
            </div>

            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              <span>{post.viewCount}</span>
            </div>
          </div>

          <span className="text-xs">
            {formatDate(new Date(post.createdAt))}
          </span>
        </CardFooter>
      </Card>
    </Link>
  );
}
