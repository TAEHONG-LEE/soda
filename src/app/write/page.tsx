"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { createPost } from "@/actions/posts";
import { getTopics } from "@/actions/topics";
import { ChevronLeft, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Topic } from "@/types";

export default function WritePage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [topics, setTopics] = useState<Topic[]>([]);
  const [selectedTopicId, setSelectedTopicId] = useState<string>("");
  const [content, setContent] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/write");
    }
  }, [status, router]);

  useEffect(() => {
    getTopics().then(setTopics);
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!selectedTopicId) {
      setError("주제를 선택해주세요.");
      return;
    }

    if (content.length < 50) {
      setError("내용을 최소 50자 이상 입력해주세요.");
      return;
    }

    if (content.length > 2000) {
      setError("내용은 2000자를 초과할 수 없습니다.");
      return;
    }

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("topicId", selectedTopicId);
      formData.append("content", content);

      await createPost(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : "게시 중 오류가 발생했습니다.");
      setIsSubmitting(false);
    }
  };

  if (status === "loading") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="flex items-center gap-4 mb-6">
        <button
          onClick={() => router.back()}
          className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full transition-colors"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <h1 className="text-xl font-bold">글쓰기</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <Card className="mb-4">
          <CardContent className="pt-4">
            <label className="block text-sm font-medium mb-3 text-zinc-700 dark:text-zinc-300">
              주제 선택
            </label>
            <div className="flex flex-wrap gap-2">
              {topics.map((topic) => (
                <button
                  key={topic.id}
                  type="button"
                  onClick={() => setSelectedTopicId(topic.id)}
                  className={cn(
                    "px-4 py-2 rounded-full text-sm font-medium transition-all",
                    "border",
                    selectedTopicId === topic.id
                      ? "bg-green-600 text-white border-green-600"
                      : "bg-zinc-50 dark:bg-zinc-800 border-zinc-200 dark:border-zinc-700 hover:border-green-500"
                  )}
                >
                  {topic.emoji} {topic.name}
                </button>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card className="mb-4">
          <CardContent className="pt-4">
            <label className="block text-sm font-medium mb-3 text-zinc-700 dark:text-zinc-300">
              내용
            </label>
            <Textarea
              placeholder="여기에 이야기를 적어주세요... (최소 50자)"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={10}
              className="min-h-[250px]"
            />
            <div className="flex justify-between items-center mt-2">
              <span
                className={cn(
                  "text-sm",
                  content.length < 50
                    ? "text-zinc-400"
                    : content.length > 2000
                    ? "text-red-500"
                    : "text-green-600"
                )}
              >
                {content.length} / 2000
              </span>
              {content.length < 50 && content.length > 0 && (
                <span className="text-sm text-zinc-400">
                  {50 - content.length}자 더 입력해주세요
                </span>
              )}
            </div>
          </CardContent>
        </Card>

        {error && (
          <div className="flex items-center gap-2 p-4 mb-4 bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 rounded-lg text-red-600 dark:text-red-400">
            <AlertCircle className="w-5 h-5 flex-shrink-0" />
            <p className="text-sm">{error}</p>
          </div>
        )}

        <div className="flex gap-3">
          <Button
            type="button"
            variant="ghost"
            onClick={() => router.back()}
            className="flex-1"
          >
            취소
          </Button>
          <Button
            type="submit"
            variant="primary"
            className="flex-1"
            isLoading={isSubmitting}
            disabled={!selectedTopicId || content.length < 50}
          >
            게시하기
          </Button>
        </div>
      </form>
    </div>
  );
}
