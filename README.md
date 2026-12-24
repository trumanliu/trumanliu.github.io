# 碳基漫游

[trumanliu.com](https://trumanliu.com) 的静态博客。使用 Astro、TypeScript 和 Tailwind CSS，正文由 Markdown 生成。Pagefind 提供浏览器本地全文搜索，RSS 和站点地图随构建更新。

## 本地运行

使用 Node.js 24。在仓库根目录执行以下命令。

```sh
npm ci
npm run dev
```

开发模式支持标题搜索。检查全文搜索和生产页面时，请运行以下命令，再打开终端输出的预览地址。

```sh
npm run build
npm test
npm run preview
```

## 发文章

在 `_posts/` 新建 `YYYY-MM-DD-文章标题.md`。日期和链接取自文件名，已发布文章请保留原文件名。空格在地址里转成短横线。示例文件如下。

```markdown
---
title: 周末骑行
topic: 生活
tags: [骑行, 济南]
description: 沿着华山湖骑了一圈。
draft: true
---

正文从这里开始。
```

删除 `draft: true` 或将其改为 `false` 后，文章才会进入生成的站点。仓库公开，请勿将私密内容写入草稿。图片放在 `public/assets/`，正文使用 `![说明](/assets/文件名.webp)`。

## 部署

推送到 `master` 会触发 GitHub Actions。工作流依次安装依赖、生成页面及搜索索引、执行测试，最后把 `dist/` 发布到 GitHub Pages。自定义域名保存在 Pages 设置、`public/CNAME` 和 `astro.config.mjs`。

首页在 `src/pages/index.astro`，通用布局在 `src/layouts/Base.astro`。夜景为参考济南高新区建筑生成的艺术插画。早期博客源自 [BY Blog](https://github.com/qiubaiying/qiubaiying.github.io) 和 [Hux Blog](https://github.com/Huxpro/huxpro.github.io)，原 MIT 许可保留在 LICENSE。
