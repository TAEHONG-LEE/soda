"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";

export async function createReport(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("로그인이 필요합니다.");
  }

  const targetType = formData.get("targetType") as "post" | "comment";
  const targetId = formData.get("targetId") as string;
  const reason = formData.get("reason") as string;

  if (!targetType || !targetId || !reason) {
    throw new Error("신고 정보를 모두 입력해주세요.");
  }

  // 중복 신고 확인
  const existingReport = await db.report.findFirst({
    where: {
      reporterId: session.user.id,
      targetType,
      targetId,
    },
  });

  if (existingReport) {
    throw new Error("이미 신고한 콘텐츠입니다.");
  }

  // 대상 확인
  if (targetType === "post") {
    const post = await db.post.findUnique({
      where: { id: targetId, isDeleted: false },
    });

    if (!post) {
      throw new Error("게시글을 찾을 수 없습니다.");
    }

    await db.report.create({
      data: {
        reporterId: session.user.id,
        targetType,
        targetId,
        postId: targetId,
        reason,
      },
    });
  } else {
    const comment = await db.comment.findUnique({
      where: { id: targetId, isDeleted: false },
    });

    if (!comment) {
      throw new Error("댓글을 찾을 수 없습니다.");
    }

    await db.report.create({
      data: {
        reporterId: session.user.id,
        targetType,
        targetId,
        commentId: targetId,
        reason,
      },
    });
  }

  return { success: true };
}
