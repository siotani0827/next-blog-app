import { prisma } from "@/lib/prisma";
import { NextResponse, NextRequest } from "next/server";

type RequestBody = {
  title: string;
  content: string;
  coverImageURL: string;
  categoryIds: string[];
};

export const POST = async (req: NextRequest) => {
  try {
    const requestBody = (await req.json()) as RequestBody;
    const { title, content, coverImageURL, categoryIds } = requestBody;

    // 指定されたカテゴリIDがDBに存在するか確認
    const categories = await prisma.category.findMany({
      where: {
        id: { in: categoryIds },
      },
    });
    if (categories.length !== categoryIds.length) {
      return NextResponse.json(
        { error: "指定されたカテゴリが存在しません" },
        { status: 400 }
      );
    }

    // 投稿記事の作成とカテゴリの紐づけ
    const post = await prisma.post.create({
      data: {
        title,
        content,
        coverImageURL,
        categories: {
          create: categoryIds.map((categoryId) => ({
            categoryId,
          })),
        },
      },
    });

    return NextResponse.json(post);
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { error: "投稿記事の作成に失敗しました" },
      { status: 500 }
    );
  }
};