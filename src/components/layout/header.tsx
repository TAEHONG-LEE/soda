"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { PenSquare, User, LogOut } from "lucide-react";

export function Header() {
  const { data: session, status } = useSession();

  return (
    <header className="sticky top-0 z-50 bg-white/80 dark:bg-zinc-950/80 backdrop-blur-md border-b border-zinc-200 dark:border-zinc-800">
      <div className="max-w-2xl mx-auto px-4 h-14 flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <span className="text-2xl">🎋</span>
          <span className="font-bold text-lg text-zinc-900 dark:text-white">
            대나무숲
          </span>
        </Link>

        <div className="flex items-center gap-2">
          {status === "loading" ? (
            <div className="h-8 w-20 bg-zinc-200 dark:bg-zinc-800 rounded-lg animate-pulse" />
          ) : session ? (
            <>
              <Link href="/write">
                <Button size="sm" variant="primary">
                  <PenSquare className="w-4 h-4" />
                  <span className="hidden sm:inline">글쓰기</span>
                </Button>
              </Link>
              <Link href="/mypage">
                <Button size="sm" variant="ghost">
                  <User className="w-4 h-4" />
                </Button>
              </Link>
              <Button
                size="sm"
                variant="ghost"
                onClick={() => signOut({ callbackUrl: "/" })}
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </>
          ) : (
            <Link href="/login">
              <Button size="sm" variant="primary">
                로그인
              </Button>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
