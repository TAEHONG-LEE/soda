"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/utils";
import { createComment } from "@/actions/comments";
import { MessageCircle, Flag } from "lucide-react";
import { cn } from "@/lib/utils";

interface Comment {
  id: string;
  anonymousName: string;
  content: string;
  createdAt: Date;
  replies?: Comment[];
}

interface CommentItemProps {
  comment: Comment;
  postId: string;
  isReply?: boolean;
  onReply: (commentId: string) => void;
  isReplying: boolean;
  onCancelReply: () => void;
}

export function CommentItem({
  comment,
  postId,
  isReply = false,
  onReply,
  isReplying,
  onCancelReply,
}: CommentItemProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [replyContent, setReplyContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReply = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) {
      router.push("/login");
      return;
    }

    if (!replyContent.trim()) return;

    setIsSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("postId", postId);
      formData.append("content", replyContent);
      formData.append("parentId", comment.id);

      await createComment(formData);
      setReplyContent("");
      onCancelReply();
    } catch (error) {
      console.error("Failed to create reply:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className={cn(
        "bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800",
        isReply && "ml-8 border-l-2 border-l-green-500"
      )}
    >
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-zinc-600 dark:text-zinc-400">
            {comment.anonymousName}
          </span>
          <div className="flex items-center gap-2">
            <span className="text-xs text-zinc-400">
              {formatDate(new Date(comment.createdAt))}
            </span>
            <button className="p-1 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 rounded transition-colors">
              <Flag className="w-3 h-3" />
            </button>
          </div>
        </div>

        <p className="text-zinc-900 dark:text-white whitespace-pre-wrap">
          {comment.content}
        </p>

        {!isReply && (
          <button
            onClick={() => onReply(comment.id)}
            className="mt-3 flex items-center gap-1 text-sm text-zinc-500 hover:text-green-600 transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            답글
          </button>
        )}

        {isReplying && !isReply && (
          <form onSubmit={handleReply} className="mt-4">
            <Textarea
              placeholder="답글을 입력하세요..."
              value={replyContent}
              onChange={(e) => setReplyContent(e.target.value)}
              rows={2}
              className="text-sm"
            />
            <div className="flex justify-end gap-2 mt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={onCancelReply}
              >
                취소
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                isLoading={isSubmitting}
                disabled={!replyContent.trim() || replyContent.length > 500}
              >
                등록
              </Button>
            </div>
          </form>
        )}
      </div>

      {comment.replies && comment.replies.length > 0 && (
        <div className="border-t border-zinc-100 dark:border-zinc-800">
          {comment.replies.map((reply) => (
            <CommentItem
              key={reply.id}
              comment={reply}
              postId={postId}
              isReply
              onReply={() => {}}
              isReplying={false}
              onCancelReply={() => {}}
            />
          ))}
        </div>
      )}
    </div>
  );
}
