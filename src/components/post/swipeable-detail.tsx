"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDate } from "@/lib/utils";
import { REACTION_EMOJI, type ReactionType } from "@/types";
import {
  ChevronLeft,
  ChevronUp,
  ChevronDown,
  Eye,
  MessageCircle,
  Flag,
  Share2
} from "lucide-react";

interface Post {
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
}

interface SwipeableDetailProps {
  posts: Post[];
  initialIndex: number;
  currentPostDetail: {
    comments: Array<{
      id: string;
      anonymousName: string;
      content: string;
      createdAt: Date;
      replies?: Array<{
        id: string;
        anonymousName: string;
        content: string;
        createdAt: Date;
      }>;
    }>;
  } | null;
}

export function SwipeableDetail({ posts, initialIndex, currentPostDetail }: SwipeableDetailProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [translateY, setTranslateY] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [showNextHint, setShowNextHint] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const startY = useRef(0);
  const startScrollTop = useRef(0);

  const currentPost = posts[currentIndex];
  const nextPost = posts[currentIndex + 1];
  const prevPost = posts[currentIndex - 1];

  // URL 업데이트
  useEffect(() => {
    if (currentPost) {
      window.history.replaceState(null, "", `/post/${currentPost.id}`);
    }
  }, [currentPost]);

  // 다음 글 힌트 애니메이션
  useEffect(() => {
    if (nextPost) {
      const timer = setTimeout(() => {
        setShowNextHint(true);
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [currentIndex, nextPost]);

  const goToIndex = useCallback((index: number) => {
    if (index >= 0 && index < posts.length) {
      setCurrentIndex(index);
      setTranslateY(0);
      // 스크롤 위치 초기화
      if (contentRef.current) {
        contentRef.current.scrollTop = 0;
      }
    }
  }, [posts.length]);

  const goNext = useCallback(() => {
    if (currentIndex < posts.length - 1) {
      goToIndex(currentIndex + 1);
    }
  }, [currentIndex, posts.length, goToIndex]);

  const goPrev = useCallback(() => {
    if (currentIndex > 0) {
      goToIndex(currentIndex - 1);
    }
  }, [currentIndex, goToIndex]);

  // 터치 이벤트 핸들러
  const handleTouchStart = (e: React.TouchEvent) => {
    startY.current = e.touches[0].clientY;
    startScrollTop.current = contentRef.current?.scrollTop || 0;
    setIsDragging(true);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    if (!isDragging) return;

    const currentY = e.touches[0].clientY;
    const diff = currentY - startY.current;
    const content = contentRef.current;

    if (!content) return;

    const isAtTop = content.scrollTop <= 0;
    const isAtBottom = content.scrollTop + content.clientHeight >= content.scrollHeight - 10;

    // 스크롤이 끝에 도달했을 때만 스와이프 활성화
    if ((isAtTop && diff > 0) || (isAtBottom && diff < 0)) {
      e.preventDefault();

      // 경계에서 저항감
      if ((currentIndex === 0 && diff > 0) || (currentIndex === posts.length - 1 && diff < 0)) {
        setTranslateY(diff * 0.2);
      } else {
        setTranslateY(diff * 0.5);
      }
    }
  };

  const handleTouchEnd = () => {
    setIsDragging(false);

    if (Math.abs(translateY) > 60) {
      if (translateY < 0) {
        goNext();
      } else {
        goPrev();
      }
    } else {
      setTranslateY(0);
    }
  };

  // 키보드 네비게이션
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === "ArrowDown" || e.key === "j") {
        goNext();
      } else if (e.key === "ArrowUp" || e.key === "k") {
        goPrev();
      } else if (e.key === "Escape") {
        router.push("/");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goNext, goPrev, router]);

  if (!currentPost) return null;

  const comments = currentPostDetail?.comments || [];

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950">
      {/* 헤더 */}
      <header className="sticky top-0 z-40 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
        <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => router.push("/")}
              className="p-2 -ml-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-xl">{currentPost.topic.emoji}</span>
              <span className="font-medium text-sm text-zinc-600 dark:text-zinc-400">
                {currentPost.topic.name}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400 bg-zinc-100 dark:bg-zinc-800 px-2 py-1 rounded-full">
              {currentIndex + 1} / {posts.length}
            </span>
            <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <Share2 className="w-5 h-5 text-zinc-500" />
            </button>
            <button className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors">
              <Flag className="w-5 h-5 text-zinc-500" />
            </button>
          </div>
        </div>
      </header>

      {/* 메인 콘텐츠 */}
      <div
        ref={containerRef}
        className="relative"
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
      >
        <div
          ref={contentRef}
          className="max-w-2xl mx-auto transition-transform duration-300 ease-out"
          style={{
            transform: `translateY(${translateY}px)`,
            transition: isDragging ? "none" : "transform 0.3s ease-out",
          }}
        >
          {/* 첫 번째 글 표시 */}
          {!prevPost && (
            <div className="mx-4 mt-4 text-center py-4">
              <p className="text-zinc-400 text-xs">첫 번째 글이에요</p>
            </div>
          )}

          {/* 이전 글 미리보기 */}
          {prevPost && (
            <div
              className={`mx-4 mt-4 transition-all duration-500 ${showNextHint ? 'opacity-100 translate-y-0' : 'opacity-0 -translate-y-4'}`}
              onClick={goPrev}
            >
              <div className="bg-gradient-to-b from-green-500/10 to-transparent rounded-b-2xl pb-4">
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-lg cursor-pointer hover:border-green-500/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span>{prevPost.topic.emoji}</span>
                      <span className="text-xs text-zinc-500">{prevPost.topic.name}</span>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 dark:text-green-500 text-xs font-medium">
                      <ChevronDown className="w-4 h-4 animate-bounce" />
                      이전 글
                    </div>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm line-clamp-2">
                    {prevPost.content}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 스와이프 힌트 (드래그 중) */}
          {prevPost && translateY > 40 && (
            <div className="fixed top-20 left-0 right-0 flex justify-center pointer-events-none z-50">
              <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm flex items-center gap-2 shadow-lg animate-pulse">
                <ChevronDown className="w-4 h-4" />
                놓으면 이전 글로
              </div>
            </div>
          )}

          {nextPost && translateY < -40 && (
            <div className="fixed bottom-32 left-0 right-0 flex justify-center pointer-events-none z-50">
              <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm flex items-center gap-2 shadow-lg animate-pulse">
                <ChevronUp className="w-4 h-4" />
                놓으면 다음 글로
              </div>
            </div>
          )}

          {/* 현재 글 */}
          <article className="px-4 py-6">
            {/* 작성자 정보 */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="font-medium text-zinc-900 dark:text-white">
                  {currentPost.anonymousName}
                </p>
                <p className="text-xs text-zinc-500">
                  {formatDate(new Date(currentPost.createdAt))}
                </p>
              </div>
              <div className="flex items-center gap-1 text-zinc-400 text-sm">
                <Eye className="w-4 h-4" />
                <span>{currentPost.viewCount}</span>
              </div>
            </div>

            {/* 본문 */}
            <div className="mb-6">
              <p className="text-zinc-800 dark:text-zinc-100 text-base leading-relaxed whitespace-pre-wrap">
                {currentPost.content}
              </p>
            </div>

            {/* 반응 */}
            <div className="flex items-center gap-2 flex-wrap mb-6 pb-6 border-b border-zinc-200 dark:border-zinc-800">
              {currentPost.reactions.length > 0 ? (
                currentPost.reactions.map((reaction) => (
                  <button
                    key={reaction.reactionType}
                    className="flex items-center gap-1.5 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 px-3 py-1.5 rounded-full transition-colors"
                  >
                    <span className="text-lg">{REACTION_EMOJI[reaction.reactionType as ReactionType]}</span>
                    <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {reaction._count}
                    </span>
                  </button>
                ))
              ) : (
                <p className="text-sm text-zinc-400">첫 반응을 남겨보세요!</p>
              )}
            </div>

            {/* 댓글 섹션 */}
            <section>
              <h2 className="font-bold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                댓글 {comments.length}개
              </h2>

              {comments.length > 0 ? (
                <div className="space-y-4">
                  {comments.slice(0, 5).map((comment) => (
                    <div key={comment.id} className="bg-white dark:bg-zinc-900 rounded-xl p-4 border border-zinc-200 dark:border-zinc-800">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                          {comment.anonymousName}
                        </span>
                        <span className="text-xs text-zinc-400">
                          {formatDate(new Date(comment.createdAt))}
                        </span>
                      </div>
                      <p className="text-zinc-800 dark:text-zinc-200 text-sm">
                        {comment.content}
                      </p>

                      {/* 대댓글 */}
                      {comment.replies && comment.replies.length > 0 && (
                        <div className="mt-3 pl-4 border-l-2 border-zinc-200 dark:border-zinc-700 space-y-3">
                          {comment.replies.map((reply) => (
                            <div key={reply.id}>
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                                  {reply.anonymousName}
                                </span>
                                <span className="text-xs text-zinc-400">
                                  {formatDate(new Date(reply.createdAt))}
                                </span>
                              </div>
                              <p className="text-zinc-700 dark:text-zinc-300 text-sm">
                                {reply.content}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}

                  {comments.length > 5 && (
                    <button className="w-full py-3 text-center text-green-600 dark:text-green-500 text-sm font-medium hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors">
                      댓글 {comments.length - 5}개 더 보기
                    </button>
                  )}
                </div>
              ) : (
                <div className="text-center py-8 text-zinc-400">
                  <MessageCircle className="w-12 h-12 mx-auto mb-2 opacity-30" />
                  <p>아직 댓글이 없어요</p>
                  <p className="text-sm">첫 댓글을 남겨보세요!</p>
                </div>
              )}
            </section>
          </article>

          {/* 다음 글 미리보기 */}
          {nextPost && (
            <div
              className={`mx-4 mb-24 transition-all duration-500 ${showNextHint ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}
              onClick={goNext}
            >
              <div className="bg-gradient-to-t from-green-500/10 to-transparent rounded-t-2xl pt-4">
                <div className="bg-white dark:bg-zinc-900 rounded-2xl p-4 border border-zinc-200 dark:border-zinc-800 shadow-lg cursor-pointer hover:border-green-500/50 transition-colors">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span>{nextPost.topic.emoji}</span>
                      <span className="text-xs text-zinc-500">{nextPost.topic.name}</span>
                    </div>
                    <div className="flex items-center gap-1 text-green-600 dark:text-green-500 text-xs font-medium">
                      <ChevronUp className="w-4 h-4 animate-bounce" />
                      스와이프
                    </div>
                  </div>
                  <p className="text-zinc-600 dark:text-zinc-400 text-sm line-clamp-2">
                    {nextPost.content}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* 마지막 글 표시 */}
          {!nextPost && (
            <div className="mx-4 mb-24 text-center py-8">
              <p className="text-zinc-400 text-sm">모든 글을 읽었어요!</p>
              <Link
                href="/"
                className="inline-block mt-2 text-green-600 dark:text-green-500 font-medium hover:underline"
              >
                피드로 돌아가기
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* 하단 고정 입력창 */}
      <div className="fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 p-4 pb-safe">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="댓글을 입력하세요..."
              className="flex-1 bg-zinc-100 dark:bg-zinc-800 rounded-full px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <button className="bg-green-500 hover:bg-green-600 text-white px-4 py-2.5 rounded-full text-sm font-medium transition-colors">
              작성
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
