"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faPlus,
  faFileLines,
  faTrash,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type CategoryApiResponse = {
  id: string;
  name: string;
  createdAt: string;
  updatedAt: string;
};

const Page: React.FC = () => {
  const [categories, setCategories] = useState<CategoryApiResponse[] | null>(
    null,
  );
  const [isLoading, setIsLoading] = useState(true);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchCategories = async () => {
    try {
      const response = await fetch("/api/categories", { cache: "no-store" });
      if (!response.ok) {
        throw new Error(`${response.status}: ${response.statusText}`);
      }
      const data = (await response.json()) as CategoryApiResponse[];
      setCategories(data);
      setFetchErrorMsg(null);
    } catch (error) {
      setCategories(null);
      setFetchErrorMsg(
        error instanceof Error ? error.message : "カテゴリの取得に失敗しました",
      );
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`カテゴリ「${name}」を本当に削除しますか？`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/categories/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      await fetchCategories();
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `カテゴリのDELETEリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="text-gray-500">
        <FontAwesomeIcon icon={faSpinner} className="mr-1 animate-spin" />
        Loading...
      </div>
    );
  }

  if (!categories) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-4 text-2xl font-bold text-slate-900">
        カテゴリ一覧（管理）
      </div>

      {/* 上部アクションボタン */}
      <div className="mb-6 flex flex-wrap gap-2">
        <Link
          href="/admin/categories/new"
          className="inline-flex items-center gap-1.5 rounded-md bg-indigo-500 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-indigo-600"
        >
          <FontAwesomeIcon icon={faPlus} />
          カテゴリの新規作成
        </Link>
        <Link
          href="/admin/posts"
          className="inline-flex items-center gap-1.5 rounded-md bg-slate-600 px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-slate-700"
        >
          <FontAwesomeIcon icon={faFileLines} />
          投稿記事一覧(管理)
        </Link>
      </div>

      {/* カテゴリ一覧 */}
      {categories.length === 0 ? (
        <div className="text-gray-500">
          （カテゴリは1個も作成されていません）
        </div>
      ) : (
        <div className={cn("space-y-3", isSubmitting && "opacity-50")}>
          {categories.map((category) => (
            <div
              key={category.id}
              className="flex items-center justify-between rounded-md border border-slate-200 bg-white px-4 py-3 shadow-xs"
            >
              <Link
                href={`/admin/categories/${category.id}`}
                className="font-bold text-indigo-600 hover:underline"
              >
                {category.name}
              </Link>
              <button
                type="button"
                onClick={() => handleDelete(category.id, category.name)}
                disabled={isSubmitting}
                className="inline-flex items-center gap-1.5 rounded-md bg-red-500 px-3.5 py-1.5 text-sm font-bold text-white transition-colors hover:bg-red-600 disabled:opacity-50"
              >
                <FontAwesomeIcon icon={faTrash} className="text-xs" />
                削除
              </button>
            </div>
          ))}
        </div>
      )}
    </main>
  );
};

export default Page;