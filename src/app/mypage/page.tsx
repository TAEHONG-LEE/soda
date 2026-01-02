"use client";

import { useEffect, useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { User, LogOut, Crown, Bell, Shield, HelpCircle, Pencil, Check, X, UserCircle } from "lucide-react";
import { updateNickname, getUserProfile } from "@/actions/user";

export default function MyPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const [profile, setProfile] = useState<{
    nickname: string | null;
    isAnonymous: boolean;
    _count: { posts: number; comments: number };
  } | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [newNickname, setNewNickname] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login?callbackUrl=/mypage");
    }
  }, [status, router]);

  useEffect(() => {
    if (session?.user?.id) {
      getUserProfile().then((data) => {
        if (data) {
          setProfile({
            nickname: data.nickname,
            isAnonymous: data.isAnonymous,
            _count: data._count,
          });
          setNewNickname(data.nickname || "");
        }
      });
    }
  }, [session]);

  const handleSaveNickname = async () => {
    setIsLoading(true);
    setError("");

    const result = await updateNickname(newNickname);

    if (result.error) {
      setError(result.error);
    } else {
      setProfile((prev) => prev ? { ...prev, nickname: newNickname } : null);
      setIsEditing(false);
    }

    setIsLoading(false);
  };

  const handleCancelEdit = () => {
    setNewNickname(profile?.nickname || "");
    setIsEditing(false);
    setError("");
  };

  if (status === "loading") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!session) return null;

  const displayName = profile?.nickname || session.user.nickname || "익명 사용자";
  const isAnonymous = profile?.isAnonymous ?? true;

  const menuItems = [
    {
      icon: Crown,
      label: "VIP 구독",
      description: "광고 제거, 무제한 글쓰기",
      href: "#",
      badge: "월 3,900원",
    },
    {
      icon: Bell,
      label: "알림 설정",
      description: "푸시 알림 관리",
      href: "#",
    },
    {
      icon: Shield,
      label: "개인정보 처리방침",
      description: "개인정보 보호 정책",
      href: "#",
    },
    {
      icon: HelpCircle,
      label: "고객센터",
      description: "문의 및 도움말",
      href: "#",
    },
  ];

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <h1 className="text-xl font-bold mb-6">마이페이지</h1>

      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full flex items-center justify-center">
              {session.user.image ? (
                <img
                  src={session.user.image}
                  alt="Profile"
                  className="w-16 h-16 rounded-full"
                />
              ) : (
                <User className="w-8 h-8 text-green-600" />
              )}
            </div>
            <div className="flex-1">
              {isEditing ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-2">
                    <Input
                      value={newNickname}
                      onChange={(e) => setNewNickname(e.target.value)}
                      placeholder="새 닉네임 입력"
                      className="flex-1 h-9"
                      maxLength={20}
                    />
                    <button
                      onClick={handleSaveNickname}
                      disabled={isLoading}
                      className="p-2 text-green-600 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-full"
                    >
                      <Check className="w-5 h-5" />
                    </button>
                    <button
                      onClick={handleCancelEdit}
                      className="p-2 text-zinc-500 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-full"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                  {error && <p className="text-xs text-red-500">{error}</p>}
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <p className="font-bold text-lg text-zinc-900 dark:text-white">
                    {displayName}
                  </p>
                  {!isAnonymous && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="p-1 text-zinc-400 hover:text-green-600 hover:bg-green-50 dark:hover:bg-green-900/50 rounded-full"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
              <div className="flex items-center gap-2 mt-1">
                {isAnonymous ? (
                  <span className="text-xs px-2 py-0.5 bg-zinc-100 dark:bg-zinc-800 text-zinc-500 rounded-full">
                    익명 사용자
                  </span>
                ) : (
                  <span className="text-xs px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-full">
                    Google 계정
                  </span>
                )}
              </div>
              {session.user.email && (
                <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1">
                  {session.user.email}
                </p>
              )}
            </div>
          </div>

          {/* 활동 통계 */}
          {profile && (
            <div className="mt-6 pt-4 border-t border-zinc-100 dark:border-zinc-800 flex justify-around">
              <div className="text-center">
                <p className="text-xl font-bold text-zinc-900 dark:text-white">
                  {profile._count.posts}
                </p>
                <p className="text-xs text-zinc-500">작성 글</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold text-zinc-900 dark:text-white">
                  {profile._count.comments}
                </p>
                <p className="text-xs text-zinc-500">작성 댓글</p>
              </div>
            </div>
          )}

          {/* 익명 사용자 Google 연동 안내 */}
          {isAnonymous && (
            <div className="mt-4 p-3 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-200 dark:border-amber-800">
              <div className="flex items-start gap-2">
                <UserCircle className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 dark:text-amber-200">
                    닉네임을 바꾸고 싶으세요?
                  </p>
                  <p className="text-xs text-amber-600 dark:text-amber-300 mt-1">
                    Google 계정으로 로그인하면 닉네임을 자유롭게 변경할 수 있어요!
                  </p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="space-y-3">
        {menuItems.map((item) => (
          <Card key={item.label} className="hover:border-green-500/50 cursor-pointer">
            <CardContent className="py-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-zinc-100 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                  <item.icon className="w-5 h-5 text-zinc-600 dark:text-zinc-400" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-zinc-900 dark:text-white">
                    {item.label}
                  </p>
                  <p className="text-sm text-zinc-500 dark:text-zinc-400">
                    {item.description}
                  </p>
                </div>
                {item.badge && (
                  <span className="px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 text-sm font-medium rounded-full">
                    {item.badge}
                  </span>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="mt-8">
        <Button
          variant="danger"
          className="w-full"
          onClick={() => signOut({ callbackUrl: "/" })}
        >
          <LogOut className="w-4 h-4 mr-2" />
          로그아웃
        </Button>
      </div>

      <p className="text-center text-xs text-zinc-400 mt-8">
        대나무숲 v1.0.0
      </p>
    </div>
  );
}
