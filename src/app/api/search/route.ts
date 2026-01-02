import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams;
  const query = searchParams.get("q");

  if (!query || query.length < 2) {
    return NextResponse.json({ posts: [] });
  }

  try {
    const posts = await db.post.findMany({
      where: {
        isDeleted: false,
        content: {
          contains: query,
        },
      },
      include: {
        topic: true,
        _count: {
          select: { comments: true },
        },
      },
      orderBy: { createdAt: "desc" },
      take: 20,
    });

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

    return NextResponse.json({ posts: postsWithReactions });
  } catch (error) {
    console.error("Search error:", error);
    return NextResponse.json({ posts: [] }, { status: 500 });
  }
}
