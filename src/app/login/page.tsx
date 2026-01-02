"use client";

import { Suspense, useState } from "react";
import { signIn } from "next-auth/react";
import { useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

function LoginForm() {
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") || "/";
  const [isLoading, setIsLoading] = useState(false);

  const handleAnonymousStart = async () => {
    setIsLoading(true);
    await signIn("anonymous", {
      callbackUrl,
    });
  };

  const handleGoogleLogin = () => {
    signIn("google", { callbackUrl });
  };

  return (
    <div className="space-y-6">
      {/* 메인 시작 버튼 */}
      <Button
        onClick={handleAnonymousStart}
        variant="primary"
        className="w-full h-14 text-lg font-bold flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 shadow-lg shadow-green-500/25"
        isLoading={isLoading}
      >
        <Sparkles className="w-5 h-5" />
        익명으로 시작하기
      </Button>

      <p className="text-center text-sm text-zinc-500 dark:text-zinc-400">
        클릭 한 번으로 바로 시작!<br />
        <span className="text-xs">자동으로 익명 닉네임이 생성됩니다</span>
      </p>

      <div className="relative py-2">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-200 dark:border-zinc-800" />
        </div>
        <div className="relative flex justify-center text-xs">
          <span className="px-4 bg-white dark:bg-zinc-900 text-zinc-400">
            또는
          </span>
        </div>
      </div>

      {/* Google 로그인 (보조 옵션) */}
      <div className="space-y-3">
        <Button
          onClick={handleGoogleLogin}
          variant="default"
          className="w-full h-11 flex items-center justify-center gap-3 text-sm"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="currentColor"
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
            />
            <path
              fill="currentColor"
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
            />
            <path
              fill="currentColor"
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
            />
            <path
              fill="currentColor"
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
            />
          </svg>
          Google 계정으로 로그인
        </Button>

        <p className="text-xs text-center text-zinc-400 dark:text-zinc-500">
          Google 로그인 시 닉네임을 자유롭게 변경할 수 있어요
        </p>
      </div>

      <p className="text-xs text-center text-zinc-400 dark:text-zinc-500 pt-4 border-t border-zinc-100 dark:border-zinc-800">
        시작하면 이용약관 및 개인정보처리방침에 동의하게 됩니다.
      </p>
    </div>
  );
}

export default function LoginPage() {
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-8 pb-8">
          <div className="text-center mb-8">
            <span className="text-5xl mb-4 block">🎋</span>
            <h1 className="text-2xl font-bold text-zinc-900 dark:text-white mb-2">
              대나무숲
            </h1>
            <p className="text-zinc-500 dark:text-zinc-400">
              익명으로 솔직하게 이야기하는 공간
            </p>
          </div>

          <Suspense
            fallback={
              <div className="flex justify-center py-8">
                <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
              </div>
            }
          >
            <LoginForm />
          </Suspense>
        </CardContent>
      </Card>
    </div>
  );
}
