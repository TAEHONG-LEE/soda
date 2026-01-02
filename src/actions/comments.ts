"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateAnonymousName } from "@/lib/utils";

export async function createComment(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("로그인이 필요합니다.");
  }

  const postId = formData.get("postId") as string;
  const parentId = formData.get("parentId") as string | null;
  const content = formData.get("content") as string;

  if (!postId || !content) {
    throw new Error("내용을 입력해주세요.");
  }

  if (content.length > 500) {
    throw new Error("댓글은 500자를 초과할 수 없습니다.");
  }

  // 사용자 밴 상태 확인
  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.banUntil && user.banUntil > new Date()) {
    throw new Error(`${user.banUntil.toLocaleDateString()}까지 활동이 정지되었습니다.`);
  }

  // 게시글 존재 확인
  const post = await db.post.findUnique({
    where: { id: postId, isDeleted: false },
  });

  if (!post) {
    throw new Error("게시글을 찾을 수 없습니다.");
  }

  // 대댓글인 경우 부모 댓글 확인
  if (parentId) {
    const parentComment = await db.comment.findUnique({
      where: { id: parentId, isDeleted: false },
    });

    if (!parentComment) {
      throw new Error("원본 댓글을 찾을 수 없습니다.");
    }

    // 대댓글의 대댓글은 허용하지 않음 (1depth만)
    if (parentComment.parentId) {
      throw new Error("대댓글에는 답글을 달 수 없습니다.");
    }
  }

  const anonymousName = generateAnonymousName();

  await db.comment.create({
    data: {
      postId,
      userId: session.user.id,
      parentId: parentId || null,
      anonymousName,
      content,
    },
  });

  revalidatePath(`/post/${postId}`);
}

export async function deleteComment(commentId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("로그인이 필요합니다.");
  }

  const comment = await db.comment.findUnique({
    where: { id: commentId },
  });

  if (!comment) {
    throw new Error("댓글을 찾을 수 없습니다.");
  }

  if (comment.userId !== session.user.id) {
    throw new Error("삭제 권한이 없습니다.");
  }

  await db.comment.update({
    where: { id: commentId },
    data: { isDeleted: true },
  });

  revalidatePath(`/post/${comment.postId}`);
}
