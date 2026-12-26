"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import dayjs from "dayjs";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faTags,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";

type CategoryApiResponse = {
  id: string;
  name: string;
};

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

const Page: React.FC = () => {
  const [posts, setPosts] = useState<PostApiResponse[] | null>(null);
  const [categories, setCategories] = useState<CategoryApiResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [keyword, setKeyword] = useState("");
  const [selectedCategoryId, setSelectedCategoryId] = useState("");
  const [appliedKeyword, setAppliedKeyword] = useState("");
  const [appliedCategoryId, setAppliedCategoryId] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postsRes, catsRes] = await Promise.all([
          fetch("/api/posts", { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);
        if (!postsRes.ok) {
          throw new Error(`${postsRes.status}: ${postsRes.statusText}`);
        }
        const postsData = (await postsRes.json()) as PostApiResponse[];
        setPosts(postsData);

        if (catsRes.ok) {
          const catsData = (await catsRes.json()) as CategoryApiResponse[];
          setCategories(catsData);
        }
        setFetchErrorMsg(null);
      } catch (error) {
        setPosts(null);
        setFetchErrorMsg(
          error instanceof Error
            ? error.message
            : "投稿記事の取得に失敗しました",
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setAppliedKeyword(keyword.trim());
    setAppliedCategoryId(selectedCategoryId);
  };

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!posts) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  const filteredPosts = posts.filter((post) => {
    const matchesKeyword =
      appliedKeyword === "" ||
      post.title.toLowerCase().includes(appliedKeyword.toLowerCase());
    const matchesCategory =
      appliedCategoryId === "" ||
      post.categories.some((c) => c.category.id === appliedCategoryId);
    return matchesKeyword && matchesCategory;
  });

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 text-2xl font-bold text-slate-900">
        投稿記事一覧(管理)
      </div>

      {/* 上部アクションボタン */}
      <div className="mb-5 flex flex-wrap gap-2">
        <Link
          href="/admin/posts/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-600"
        >
          <FontAwesomeIcon icon={faPlus} />
          記事の新規作成
        </Link>
        <Link
          href="/admin/categories"
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700"
        >
          <FontAwesomeIcon icon={faTags} />
          カテゴリ一覧(管理)
        </Link>
      </div>

      {/* 検索フォーム */}
      <form
        onSubmit={handleSearch}
        className="mb-5 flex flex-wrap items-center gap-3 rounded-md border border-slate-300 bg-white p-4"
      >
        <input
          type="text"
          placeholder="タイトルで検索"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          className="w-52 rounded-md border border-slate-400 px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        />
        <select
          value={selectedCategoryId}
          onChange={(e) => setSelectedCategoryId(e.target.value)}
          className="rounded-md border border-slate-400 bg-white px-3 py-1.5 text-sm focus:border-indigo-500 focus:outline-none"
        >
          <option value="">すべてのカテゴリ</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-md bg-slate-600 px-5 py-1.5 text-sm font-bold text-white transition-colors hover:bg-slate-700"
        >
          検索
        </button>
      </form>

      {/* 記事一覧 */}
      {filteredPosts.length === 0 ? (
        <div className="text-gray-500">
          （該当する投稿記事がありません）
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map((post) => (
            <div
              key={post.id}
              className="flex items-start justify-between gap-4 rounded-md border border-slate-400 bg-white p-4 transition-colors hover:bg-slate-50"
            >
              {/* 左側：クリックで編集画面へ */}
              <Link href={`/admin/posts/${post.id}`} className="min-w-0 flex-1">
                <div className="mb-1 text-base font-bold text-slate-900">
                  {post.title}
                </div>
                <div className="mb-2 text-xs text-slate-500">
                  {dayjs(post.createdAt).format("YYYY/MM/DD")}
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {post.categories.map(({ category }) => (
                    <span
                      key={category.id}
                      className="rounded-md bg-slate-200 px-2 py-0.5 text-xs font-medium text-slate-700"
                    >
                      {category.name}
                    </span>
                  ))}
                </div>
              </Link>

              {/* 右側：別タブでプレビュー */}
              <Link
                href={`/posts/${post.id}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex shrink-0 items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 transition-colors hover:bg-slate-100"
              >
                <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
                プレビュー
              </Link>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;