"use client";
import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faSpinner,
  faArrowUpRightFromSquare,
} from "@fortawesome/free-solid-svg-icons";
import { cn } from "cn";

type CategoryApiResponse = {
  id: string;
  name: string;
};

type SelectableCategory = {
  id: string;
  name: string;
  isSelect: boolean;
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
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fetchErrorMsg, setFetchErrorMsg] = useState<string | null>(null);

  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [newCoverImageURL, setNewCoverImageURL] = useState("");
  const [checkableCategories, setCheckableCategories] = useState<
    SelectableCategory[] | null
  >(null);

  const { id } = useParams() as { id: string };
  const router = useRouter();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [postRes, catRes] = await Promise.all([
          fetch(`/api/posts/${id}`, { cache: "no-store" }),
          fetch("/api/categories", { cache: "no-store" }),
        ]);

        if (!postRes.ok) {
          throw new Error(`投稿の取得に失敗しました (${postRes.status})`);
        }
        if (!catRes.ok) {
          throw new Error(`カテゴリの取得に失敗しました (${catRes.status})`);
        }

        const postData = (await postRes.json()) as PostApiResponse;
        const catData = (await catRes.json()) as CategoryApiResponse[];

        setNewTitle(postData.title);
        setNewContent(postData.content);
        setNewCoverImageURL(postData.coverImageURL);

        const selectedIds = new Set(
          postData.categories.map((c) => c.category.id)
        );
        setCheckableCategories(
          catData.map((c) => ({
            id: c.id,
            name: c.name,
            isSelect: selectedIds.has(c.id),
          }))
        );
      } catch (error) {
        setFetchErrorMsg(
          error instanceof Error ? error.message : "データの取得に失敗しました"
        );
      } finally {
        setIsLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const switchCategoryState = (categoryId: string) => {
    if (!checkableCategories) return;
    setCheckableCategories(
      checkableCategories.map((category) =>
        category.id === categoryId
          ? { ...category, isSelect: !category.isSelect }
          : category
      )
    );
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const categoryIds = checkableCategories
        ? checkableCategories.filter((c) => c.isSelect).map((c) => c.id)
        : [];

      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "PUT",
        cache: "no-store",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: newTitle,
          content: newContent,
          coverImageURL: newCoverImageURL,
          categoryIds,
        }),
      });

      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }

      router.replace("/admin/posts");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事のPUTリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
      setIsSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm(`投稿記事「${newTitle}」を本当に削除しますか？`)) {
      return;
    }

    setIsSubmitting(true);
    try {
      const res = await fetch(`/api/admin/posts/${id}`, {
        method: "DELETE",
        cache: "no-store",
      });
      if (!res.ok) {
        throw new Error(`${res.status}: ${res.statusText}`);
      }
      router.replace("/admin/posts");
    } catch (error) {
      const errorMsg =
        error instanceof Error
          ? `投稿記事のDELETEリクエストに失敗しました\n${error.message}`
          : `予期せぬエラーが発生しました\n${error}`;
      console.error(errorMsg);
      window.alert(errorMsg);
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

  if (fetchErrorMsg) {
    return <div className="text-red-500">{fetchErrorMsg}</div>;
  }

  return (
    <main>
      <div className="mb-4 flex items-center justify-between gap-2">
        <div className="text-2xl font-bold">投稿記事の編集・削除</div>
        <Link
          href={`/posts/${id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3.5 py-1.5 text-sm font-bold text-slate-700 transition-colors hover:bg-slate-100"
        >
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} />
          プレビュー
        </Link>
      </div>

      <form
        onSubmit={handleSubmit}
        className={cn("space-y-4", isSubmitting && "opacity-50")}
      >
        <div className="space-y-1">
          <label htmlFor="title" className="block font-bold">
            タイトル
          </label>
          <input
            type="text"
            id="title"
            name="title"
            className="w-full rounded-md border border-slate-300 px-3 py-1.5"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="content" className="block font-bold">
            本文
          </label>
          <textarea
            id="content"
            name="content"
            className="h-48 w-full rounded-md border border-slate-300 px-3 py-2"
            value={newContent}
            onChange={(e) => setNewContent(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <label htmlFor="coverImageURL" className="block font-bold">
            カバーイメージ (URL)
          </label>
          <input
            type="url"
            id="coverImageURL"
            name="coverImageURL"
            className="w-full rounded-md border border-slate-300 px-3 py-1.5"
            value={newCoverImageURL}
            onChange={(e) => setNewCoverImageURL(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <div className="font-bold">タグ</div>
          <div className="flex flex-wrap gap-3">
            {checkableCategories && checkableCategories.length > 0 ? (
              checkableCategories.map((c) => (
                <label
                  key={c.id}
                  className="flex cursor-pointer items-center space-x-1.5"
                >
                  <input
                    type="checkbox"
                    checked={c.isSelect}
                    onChange={() => switchCategoryState(c.id)}
                  />
                  <span>{c.name}</span>
                </label>
              ))
            ) : (
              <div className="text-gray-500">
                （選択できるカテゴリはありません）
              </div>
            )}
          </div>
        </div>

        <div className="flex justify-end space-x-2 pt-2">
          <button
            type="submit"
            disabled={isSubmitting}
            className="rounded-md bg-indigo-500 px-5 py-1.5 font-bold text-white hover:bg-indigo-600 disabled:opacity-50"
          >
            記事を更新
          </button>
          <button
            type="button"
            onClick={handleDelete}
            disabled={isSubmitting}
            className="rounded-md bg-red-500 px-5 py-1.5 font-bold text-white hover:bg-red-600 disabled:opacity-50"
          >
            削除
          </button>
        </div>
      </form>
    </main>
  );
};

export default Page;