"use client";

import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { PostCard } from "@/components/post/post-card";
import { Search as SearchIcon } from "lucide-react";
import { db } from "@/lib/db";

interface SearchResult {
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

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    const searchPosts = async () => {
      if (query.length < 2) {
        setResults([]);
        setHasSearched(false);
        return;
      }

      setIsSearching(true);
      setHasSearched(true);

      try {
        const response = await fetch(`/api/search?q=${encodeURIComponent(query)}`);
        const data = await response.json();
        setResults(data.posts || []);
      } catch (error) {
        console.error("Search failed:", error);
        setResults([]);
      } finally {
        setIsSearching(false);
      }
    };

    const debounce = setTimeout(searchPosts, 300);
    return () => clearTimeout(debounce);
  }, [query]);

  return (
    <div className="max-w-2xl mx-auto px-4 py-6">
      <div className="sticky top-14 z-30 bg-zinc-50 dark:bg-zinc-950 pb-4">
        <div className="relative">
          <SearchIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-zinc-400" />
          <Input
            type="search"
            placeholder="검색어를 입력하세요 (2글자 이상)"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="pl-12 h-12"
          />
        </div>
      </div>

      {isSearching && (
        <div className="flex justify-center py-20">
          <div className="w-8 h-8 border-4 border-green-500 border-t-transparent rounded-full animate-spin" />
        </div>
      )}

      {!isSearching && hasSearched && results.length === 0 && (
        <div className="text-center py-20">
          <p className="text-zinc-500 dark:text-zinc-400 text-lg mb-2">
            검색 결과가 없어요
          </p>
          <p className="text-zinc-400 dark:text-zinc-500 text-sm">
            다른 검색어로 시도해보세요
          </p>
        </div>
      )}

      {!isSearching && !hasSearched && (
        <div className="text-center py-20">
          <SearchIcon className="w-12 h-12 mx-auto text-zinc-300 dark:text-zinc-600 mb-4" />
          <p className="text-zinc-500 dark:text-zinc-400">
            게시글을 검색해보세요
          </p>
        </div>
      )}

      {!isSearching && results.length > 0 && (
        <div className="space-y-4">
          <p className="text-sm text-zinc-500 mb-4">
            {results.length}개의 결과
          </p>
          {results.map((post) => (
            <PostCard key={post.id} post={post} />
          ))}
        </div>
      )}
    </div>
  );
}
