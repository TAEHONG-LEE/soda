"use client";

import { useState, useTransition } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { cn } from "@/lib/utils";
import { REACTION_EMOJI, REACTION_LABELS, type ReactionType } from "@/types";
import { toggleReaction } from "@/actions/reactions";

interface ReactionButtonsProps {
  postId: string;
  reactions: Array<{
    reactionType: string;
    _count: number;
  }>;
  userReactions?: string[];
}

const reactionTypes: ReactionType[] = ["laugh", "sad", "angry", "fire"];

export function ReactionButtons({
  postId,
  reactions,
  userReactions = [],
}: ReactionButtonsProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [optimisticReactions, setOptimisticReactions] = useState(reactions);
  const [optimisticUserReactions, setOptimisticUserReactions] = useState(userReactions);

  const handleReaction = (type: ReactionType) => {
    if (!session) {
      router.push("/login");
      return;
    }

    const hasReacted = optimisticUserReactions.includes(type);

    // 낙관적 업데이트
    setOptimisticUserReactions((prev) =>
      hasReacted ? prev.filter((r) => r !== type) : [...prev, type]
    );

    setOptimisticReactions((prev) => {
      const existing = prev.find((r) => r.reactionType === type);
      if (existing) {
        return prev.map((r) =>
          r.reactionType === type
            ? { ...r, _count: hasReacted ? r._count - 1 : r._count + 1 }
            : r
        );
      }
      return [...prev, { reactionType: type, _count: 1 }];
    });

    startTransition(async () => {
      await toggleReaction(postId, type);
    });
  };

  const getReactionCount = (type: ReactionType) => {
    return optimisticReactions.find((r) => r.reactionType === type)?._count || 0;
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {reactionTypes.map((type) => {
        const count = getReactionCount(type);
        const hasReacted = optimisticUserReactions.includes(type);

        return (
          <button
            key={type}
            onClick={() => handleReaction(type)}
            disabled={isPending}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm transition-all",
              "border",
              hasReacted
                ? "bg-green-50 dark:bg-green-950 border-green-500 text-green-700 dark:text-green-300"
                : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 text-zinc-600 dark:text-zinc-400 hover:border-zinc-300 dark:hover:border-zinc-600"
            )}
          >
            <span className="text-base">{REACTION_EMOJI[type]}</span>
            <span className="font-medium">{count}</span>
            <span className="hidden sm:inline text-xs opacity-70">
              {REACTION_LABELS[type]}
            </span>
          </button>
        );
      })}
    </div>
  );
}
