"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import type { ReactionType } from "@/types";

export async function toggleReaction(postId: string, reactionType: ReactionType) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("로그인이 필요합니다.");
  }

  const existingReaction = await db.reaction.findUnique({
    where: {
      postId_userId_reactionType: {
        postId,
        userId: session.user.id,
        reactionType,
      },
    },
  });

  if (existingReaction) {
    await db.reaction.delete({
      where: { id: existingReaction.id },
    });
  } else {
    await db.reaction.create({
      data: {
        postId,
        userId: session.user.id,
        reactionType,
      },
    });
  }

  revalidatePath(`/post/${postId}`);
}

export async function getUserReactions(postId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return [];
  }

  const reactions = await db.reaction.findMany({
    where: {
      postId,
      userId: session.user.id,
    },
    select: {
      reactionType: true,
    },
  });

  return reactions.map((r) => r.reactionType);
}
