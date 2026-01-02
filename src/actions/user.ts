"use server";

import { db } from "@/lib/db";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";

export async function updateNickname(nickname: string) {
  const session = await auth();

  if (!session?.user?.id) {
    return { error: "로그인이 필요합니다" };
  }

  // 닉네임 유효성 검사
  if (!nickname || nickname.trim().length < 2) {
    return { error: "닉네임은 2자 이상이어야 합니다" };
  }

  if (nickname.trim().length > 20) {
    return { error: "닉네임은 20자 이하여야 합니다" };
  }

  // 사용자 정보 조회
  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    return { error: "사용자를 찾을 수 없습니다" };
  }

  // 익명 사용자는 닉네임 변경 불가
  if (user.isAnonymous) {
    return { error: "익명 사용자는 닉네임을 변경할 수 없습니다. Google 로그인을 해주세요." };
  }

  // 닉네임 업데이트
  await db.user.update({
    where: { id: session.user.id },
    data: { nickname: nickname.trim() },
  });

  revalidatePath("/mypage");

  return { success: true };
}

export async function getUserProfile() {
  const session = await auth();

  if (!session?.user?.id) {
    return null;
  }

  const user = await db.user.findUnique({
    where: { id: session.user.id },
    select: {
      id: true,
      email: true,
      nickname: true,
      isAnonymous: true,
      isPremium: true,
      createdAt: true,
      _count: {
        select: {
          posts: true,
          comments: true,
        },
      },
    },
  });

  return user;
}
