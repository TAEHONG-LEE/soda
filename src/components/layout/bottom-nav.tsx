"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Home, Search, PenSquare, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSession } from "next-auth/react";

const navItems = [
  { href: "/", icon: Home, label: "홈" },
  { href: "/search", icon: Search, label: "검색" },
  { href: "/write", icon: PenSquare, label: "글쓰기", auth: true },
  { href: "/mypage", icon: User, label: "마이", auth: true },
];

export function BottomNav() {
  const pathname = usePathname();
  const { data: session } = useSession();

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 bg-white dark:bg-zinc-950 border-t border-zinc-200 dark:border-zinc-800 sm:hidden">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          const showItem = !item.auth || session;
          const href = item.auth && !session ? "/login" : item.href;

          if (!showItem && item.auth) {
            return (
              <Link
                key={item.href}
                href="/login"
                className="flex flex-col items-center gap-1 px-4 py-2"
              >
                <item.icon
                  className={cn(
                    "w-5 h-5",
                    "text-zinc-400 dark:text-zinc-500"
                  )}
                />
                <span className="text-xs text-zinc-400 dark:text-zinc-500">
                  {item.label}
                </span>
              </Link>
            );
          }

          return (
            <Link
              key={item.href}
              href={href}
              className="flex flex-col items-center gap-1 px-4 py-2"
            >
              <item.icon
                className={cn(
                  "w-5 h-5",
                  isActive
                    ? "text-green-600 dark:text-green-500"
                    : "text-zinc-400 dark:text-zinc-500"
                )}
              />
              <span
                className={cn(
                  "text-xs",
                  isActive
                    ? "text-green-600 dark:text-green-500 font-medium"
                    : "text-zinc-400 dark:text-zinc-500"
                )}
              >
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
