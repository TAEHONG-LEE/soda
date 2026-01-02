export type ReactionType = "laugh" | "sad" | "angry" | "fire";

export interface Topic {
  id: string;
  name: string;
  emoji: string;
  description: string;
  isActive: boolean;
  displayOrder: number;
}

export interface Post {
  id: string;
  userId: string;
  topicId: string;
  anonymousName: string;
  content: string;
  viewCount: number;
  isDeleted: boolean;
  createdAt: Date;
  topic: Topic;
  _count: {
    comments: number;
    reactions: number;
  };
  reactions: ReactionCount[];
}

export interface ReactionCount {
  reactionType: ReactionType;
  count: number;
}

export interface Comment {
  id: string;
  postId: string;
  userId: string;
  parentId: string | null;
  anonymousName: string;
  content: string;
  isDeleted: boolean;
  createdAt: Date;
  replies?: Comment[];
}

export interface User {
  id: string;
  email: string | null;
  isPremium: boolean;
  banUntil: Date | null;
  warningCount: number;
}

export const REACTION_EMOJI: Record<ReactionType, string> = {
  laugh: "😂",
  sad: "😢",
  angry: "🤬",
  fire: "🔥",
};

export const REACTION_LABELS: Record<ReactionType, string> = {
  laugh: "ㅋㅋㅋ",
  sad: "공감",
  angry: "같이 욕해줌",
  fire: "레전드",
};
