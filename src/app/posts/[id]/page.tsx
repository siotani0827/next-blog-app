"use client";
import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import dayjs from "dayjs";
import { cn } from "cn";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faSpinner } from "@fortawesome/free-solid-svg-icons";
import Image from "next/image";

import DOMPurify from "isomorphic-dompurify";

// APIレスポンスの型（Prisma / /api/posts/[id] 用）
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

// 投稿記事の詳細表示 /posts/[id]
const Page: React.FC = () => {
  const [post, setPost] = useState<PostApiResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // 動的ルートパラメータから 記事id を取得 （URL:/posts/[id]）
  const { id } = useParams() as { id: string };

  // コンポーネントが読み込まれたときにローカルAPI (/api/posts/[id]) からデータを取得
  useEffect(() => {
    const fetchPost = async () => {
      try {
        const requestUrl = `/api/posts/${id}`;
        const response = await fetch(requestUrl, {
          method: "GET",
          cache: "no-store",
        });
        if (!response.ok) {
          throw new Error("データの取得に失敗しました");
        }
        const data = (await response.json()) as PostApiResponse;
        setPost(data);
      } catch (e) {
        setFetchError(
          e instanceof Error ? e.message : "予期せぬエラーが発生しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchPost();
  }, [id]);

  // 取得エラー時の表示
  if (fetchError) {
    return (
      <div className="py-20 text-center text-red-500">
        {fetchError}
      </div>
    );
  }

  // 投稿データの取得中は「Loading...」を表示
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20 text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-2 animate-spin" />
        Loading...
      </div>
    );
  }

  // 投稿データが取得できなかったらエラーメッセージを表示
  if (!post) {
    return (
      <div className="py-20 text-center text-gray-600">
        指定idの投稿の取得に失敗しました。
      </div>
    );
  }

  // 日付のフォーマット
  const dtFmt = "YYYY-MM-DD";

  // HTMLコンテンツのサニタイズ
  const safeHTML = DOMPurify.sanitize(post.content, {
    ALLOWED_TAGS: ["b", "strong", "i", "em", "u", "br"],
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      {/* 記事一覧へ戻るリンク */}
      <div className="mb-6">
        <Link
          href="/"
          className="text-sm font-medium text-slate-500 transition-colors hover:text-slate-800"
        >
          ← 記事一覧に戻る
        </Link>
      </div>

      {/* 記事カード */}
      <article className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        {/* 投稿日とカテゴリ */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
          <time className="text-sm font-medium text-slate-500">
            {dayjs(post.createdAt).format(dtFmt)}
          </time>
          <div className="flex flex-wrap gap-1.5">
            {post.categories.map(({ category }) => (
              <span
                key={category.id}
                className={cn(
                  "rounded-full px-2.5 py-0.5",
                  "text-xs font-bold",
                  "border border-slate-300 bg-slate-50 text-slate-600",
                )}
              >
                {category.name}
              </span>
            ))}
          </div>
        </div>

        {/* 記事タイトル */}
        <h1 className="mb-6 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {post.title}
        </h1>

        {/* カバー画像 */}
        <div className="mb-8 overflow-hidden rounded-xl">
          <Image
            src={post.coverImageURL}
            alt={post.title}
            width={1365}
            height={768}
            priority
            className="h-auto w-full rounded-xl object-cover"
          />
        </div>

        {/* 記事本文 */}
        <div
          className="leading-relaxed text-slate-700"
          dangerouslySetInnerHTML={{ __html: safeHTML }}
        />
      </article>
    </main>
  );
};

export default Page;