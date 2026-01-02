"use server";

import { db } from "@/lib/db";

export async function getTopics() {
  const topics = await db.topic.findMany({
    where: { isActive: true },
    orderBy: { displayOrder: "asc" },
  });

  return topics;
}

export async function seedTopics() {
  const existingTopics = await db.topic.count();

  if (existingTopics > 0) {
    return;
  }

  const defaultTopics = [
    {
      name: "내 인생 최고의 쓰레기 애인",
      emoji: "💔",
      description: "최악의 연애 경험 공유",
      displayOrder: 1,
    },
    {
      name: "자기 전 떠오르는 흑역사",
      emoji: "😱",
      description: "잠들기 전 괴롭히는 과거 실수담",
      displayOrder: 2,
    },
    {
      name: "레전드 군대 썰",
      emoji: "🎖️",
      description: "군 복무 중 겪은 황당/웃픈 경험",
      displayOrder: 3,
    },
    {
      name: "한 번쯤 해보고 싶은 무모한 시도",
      emoji: "🚀",
      description: "도전하고 싶지만 망설이는 것들",
      displayOrder: 4,
    },
    {
      name: "회사에서 겪은 미친 상사",
      emoji: "🏢",
      description: "직장 내 갑질/황당 경험",
      displayOrder: 5,
    },
    {
      name: "이해 불가 우리 가족",
      emoji: "👨‍👩‍👧",
      description: "가족 간 황당한 에피소드",
      displayOrder: 6,
    },
  ];

  await db.topic.createMany({
    data: defaultTopics,
  });
}
