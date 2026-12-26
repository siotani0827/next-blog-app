"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dayjs from "dayjs";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";

// APIレスポンスの型（Prisma / /api/posts 用）
type PostApiResponse = {
  id: string;
  title: string;
  content: string;
  coverImageURL: string;
  createdAt: string;
  categories: {
    category: {
      id: string;
      name: string;
    };
  }[];
};

// 投稿記事の一覧表示 /
const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostApiResponse[] | null>(null);
  const [fetchError, setFetchError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      try {
        const requestUrl = "/api/posts";
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const data = (await response.json()) as PostApiResponse[];
        setPosts(data);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      }
    };
    fetchPosts();
  }, []);

  if (fetchError) {
    return <div className="py-20 text-center text-red-500">{fetchError}</div>;
  }

  if (!posts) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading...
      </div>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <h1 className="mb-6 text-2xl font-bold">記事一覧</h1>
      <div className="space-y-4">
        {posts.map((post) => (
          <article
            key={post.id}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm transition-shadow hover:shadow-md"
          >
            <Link href={`/posts/${post.id}`} className="block">
              <div className="mb-2 flex items-center justify-between">
                <time className="text-sm text-slate-500">
                  {dayjs(post.createdAt).format("YYYY-MM-DD")}
                </time>
                <div className="flex flex-wrap gap-1.5">
                  {post.categories.map(({ category }) => (
                    <span
                      key={category.id}
                      className="rounded-full border border-slate-300 bg-slate-50 px-2.5 py-0.5 text-xs font-bold text-slate-600"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              </div>
              <h2 className="text-xl font-bold text-slate-900">{post.title}</h2>
            </Link>
          </article>
        ))}
      </div>
    </main>
  );
};

export default Page;