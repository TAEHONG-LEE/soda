"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { generateAnonymousName } from "@/lib/utils";

export async function createPost(formData: FormData) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const topicId = formData.get("topicId") as string;
  const content = formData.get("content") as string;

  if (!topicId || !content) {
    throw new Error("주제와 내용을 모두 입력해주세요.");
  }

  if (content.length < 50) {
    throw new Error("내용은 최소 50자 이상 입력해주세요.");
  }

  if (content.length > 2000) {
    throw new Error("내용은 2000자를 초과할 수 없습니다.");
  }

  // 사용자 일일 게시 제한 확인 (비프리미엄 사용자 하루 3개)
  const user = await db.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    throw new Error("사용자를 찾을 수 없습니다.");
  }

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (user.lastPostDate && user.lastPostDate >= today) {
    if (!user.isPremium && user.dailyPostCount >= 3) {
      throw new Error("일일 게시 제한(3개)에 도달했습니다. VIP 구독으로 무제한 게시하세요!");
    }
  }

  // 밴 상태 확인
  if (user.banUntil && user.banUntil > new Date()) {
    throw new Error(`${user.banUntil.toLocaleDateString()}까지 활동이 정지되었습니다.`);
  }

  const anonymousName = generateAnonymousName();

  const post = await db.post.create({
    data: {
      userId: session.user.id,
      topicId,
      anonymousName,
      content,
    },
  });

  // 일일 게시 카운트 업데이트
  const isNewDay = !user.lastPostDate || user.lastPostDate < today;
  await db.user.update({
    where: { id: session.user.id },
    data: {
      dailyPostCount: isNewDay ? 1 : user.dailyPostCount + 1,
      lastPostDate: new Date(),
    },
  });

  revalidatePath("/");
  redirect(`/post/${post.id}`);
}

export async function getPost(postId: string) {
  const post = await db.post.findUnique({
    where: { id: postId, isDeleted: false },
    include: {
      topic: true,
      comments: {
        where: { isDeleted: false, parentId: null },
        include: {
          replies: {
            where: { isDeleted: false },
            orderBy: { createdAt: "asc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!post) return null;

  // 조회수 증가
  await db.post.update({
    where: { id: postId },
    data: { viewCount: { increment: 1 } },
  });

  // 반응 수 집계
  const reactions = await db.reaction.groupBy({
    by: ["reactionType"],
    where: { postId },
    _count: true,
  });

  return {
    ...post,
    reactions: reactions.map((r) => ({
      reactionType: r.reactionType,
      _count: r._count,
    })),
  };
}

export async function getPosts(topicId?: string | null, page: number = 1, limit: number = 10) {
  const skip = (page - 1) * limit;

  const where = {
    isDeleted: false,
    ...(topicId && { topicId }),
  };

  const [posts, total] = await Promise.all([
    db.post.findMany({
      where,
      include: {
        topic: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    }),
    db.post.count({ where }),
  ]);

  // 각 포스트의 반응 수 집계
  const postsWithReactions = await Promise.all(
    posts.map(async (post) => {
      const reactions = await db.reaction.groupBy({
        by: ["reactionType"],
        where: { postId: post.id },
        _count: true,
      });

      return {
        ...post,
        reactions: reactions.map((r) => ({
          reactionType: r.reactionType,
          _count: r._count,
        })),
      };
    })
  );

  return {
    posts: postsWithReactions,
    hasMore: skip + posts.length < total,
    total,
  };
}

export async function getAdjacentPosts(currentPostId: string, topicId?: string | null) {
  const currentPost = await db.post.findUnique({
    where: { id: currentPostId },
    select: { createdAt: true },
  });

  if (!currentPost) return { prevPost: null, nextPost: null };

  const where = {
    isDeleted: false,
    ...(topicId && { topicId }),
  };

  const [prevPost, nextPost] = await Promise.all([
    db.post.findFirst({
      where: {
        ...where,
        createdAt: { gt: currentPost.createdAt },
      },
      orderBy: { createdAt: "asc" },
      select: { id: true },
    }),
    db.post.findFirst({
      where: {
        ...where,
        createdAt: { lt: currentPost.createdAt },
      },
      orderBy: { createdAt: "desc" },
      select: { id: true },
    }),
  ]);

  return { prevPost, nextPost };
}

export async function getPostsForSwiper(currentPostId: string, count: number = 10) {
  const currentPost = await db.post.findUnique({
    where: { id: currentPostId },
    select: { createdAt: true },
  });

  if (!currentPost) return { posts: [], currentIndex: 0 };

  // 현재 게시글 포함 앞뒤로 게시글 가져오기
  const [beforePosts, currentAndAfter] = await Promise.all([
    db.post.findMany({
      where: {
        isDeleted: false,
        createdAt: { gt: currentPost.createdAt },
      },
      include: { topic: true },
      orderBy: { createdAt: "asc" },
      take: Math.floor(count / 2),
    }),
    db.post.findMany({
      where: {
        isDeleted: false,
        createdAt: { lte: currentPost.createdAt },
      },
      include: { topic: true },
      orderBy: { createdAt: "desc" },
      take: Math.ceil(count / 2) + 1,
    }),
  ]);

  // 시간순으로 정렬 (최신이 먼저)
  const allPosts = [...beforePosts.reverse(), ...currentAndAfter];

  // 각 포스트의 반응 수 집계
  const postsWithReactions = await Promise.all(
    allPosts.map(async (post) => {
      const reactions = await db.reaction.groupBy({
        by: ["reactionType"],
        where: { postId: post.id },
        _count: true,
      });

      const commentCount = await db.comment.count({
        where: { postId: post.id, isDeleted: false },
      });

      return {
        ...post,
        reactions: reactions.map((r) => ({
          reactionType: r.reactionType,
          _count: r._count,
        })),
        _count: { comments: commentCount },
      };
    })
  );

  const currentIndex = postsWithReactions.findIndex((p) => p.id === currentPostId);

  return { posts: postsWithReactions, currentIndex: Math.max(0, currentIndex) };
}

export async function deletePost(postId: string) {
  const session = await auth();

  if (!session?.user?.id) {
    throw new Error("로그인이 필요합니다.");
  }

  const post = await db.post.findUnique({
    where: { id: postId },
  });

  if (!post) {
    throw new Error("게시글을 찾을 수 없습니다.");
  }

  if (post.userId !== session.user.id) {
    throw new Error("삭제 권한이 없습니다.");
  }

  await db.post.update({
    where: { id: postId },
    data: { isDeleted: true },
  });

  revalidatePath("/");
  redirect("/");
}
