// routes/index.js
var express = require("express");
var router = express.Router();

const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

/**
 * メインページ
 * - これまでのブログ一覧を表示
 */
router.get("/", async function (req, res, next) {
  try {
    const blogs = await prisma.blog.findMany({
      orderBy: { id: "desc" }, // 新しい順
    });
    res.render("index", { blogs: blogs });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error fetching blogs");
  }
});

/**
 * 新しいブログ投稿（メインページのフォームから）
 * - タイトル / 日付 / 内容を受け取って DB に保存
 */
router.post("/", async function (req, res, next) {
  const { title, date, content } = req.body;

  try {
    await prisma.blog.create({
      data: {
        title: title,
        date: date,
        content: content,
      },
    });
    res.redirect("/"); // 追加後はメインページに戻る
  } catch (error) {
    console.error(error);
    res.status(500).send("Error creating blog");
  }
});

/**
 * 検索結果ページ
 * - POST でのみアクセス
 * - キーワードが「タイトル」または「内容」に含まれる記事だけ表示
 */
router.post("/search", async function (req, res, next) {
  const keyword = req.body.keyword || "";

  try {
    const blogs = await prisma.blog.findMany({
      where: {
        OR: [
          {
            title: {
              contains: keyword,
            },
          },
          {
            content: {
              contains: keyword,
            },
          },
        ],
      },
      orderBy: { id: "desc" },
    });

    res.render("search", {
      blogs: blogs,
      keyword: keyword,
    });
  } catch (error) {
    console.error(error);
    res.status(500).send("Error searching blogs");
  }
});

module.exports = router;
