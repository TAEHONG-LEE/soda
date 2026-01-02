"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { CommentItem } from "./comment-item";
import { createComment } from "@/actions/comments";
import { MessageCircle } from "lucide-react";

interface Comment {
  id: string;
  anonymousName: string;
  content: string;
  createdAt: Date;
  replies?: Comment[];
}

interface CommentSectionProps {
  postId: string;
  comments: Comment[];
}

export function CommentSection({ postId, comments }: CommentSectionProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [replyingTo, setReplyingTo] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent, parentId?: string) => {
    e.preventDefault();

    if (!session) {
      router.push("/login");
      return;
    }

    if (!content.trim()) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("postId", postId);
      formData.append("content", content);
      if (parentId) {
        formData.append("parentId", parentId);
      }

      await createComment(formData);
      setContent("");
      setReplyingTo(null);
    } catch (error) {
      console.error("Failed to create comment:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-4">
        <MessageCircle className="w-5 h-5" />
        <h2 className="font-bold">댓글 {comments.length}</h2>
      </div>

      <Card className="mb-6">
        <CardContent className="pt-4">
          <form onSubmit={(e) => handleSubmit(e)}>
            <Textarea
              placeholder={
                session ? "댓글을 입력하세요..." : "로그인 후 댓글을 작성할 수 있습니다."
              }
              value={content}
              onChange={(e) => setContent(e.target.value)}
              rows={3}
              disabled={!session}
            />
            <div className="flex justify-between items-center mt-3">
              <span className="text-sm text-zinc-400">
                {content.length} / 500
              </span>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
                disabled={!session || !content.trim() || content.length > 500}
              >
                등록
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {comments.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-zinc-400 dark:text-zinc-500">
            아직 댓글이 없어요. 첫 댓글을 남겨보세요!
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {comments.map((comment) => (
            <CommentItem
              key={comment.id}
              comment={comment}
              postId={postId}
              onReply={(commentId) => setReplyingTo(commentId)}
              isReplying={replyingTo === comment.id}
              onCancelReply={() => setReplyingTo(null)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
