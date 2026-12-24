import { getCollection } from 'astro:content';

export const siteName = '碳基漫游';
export const tagline = '在硅基智能的时代，记录一个碳基生命的日常。';

export async function listPosts() {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.map(entry => {
    const parts = /^(\d{4}-\d\d-\d\d)-(.+)$/.exec(entry.id);
    if (!parts) throw new Error('文章文件名应为 YYYY-MM-DD-标题.md，当前为 ' + entry.id);
    const [, date, slug] = parts;
    const body = entry.body?.trim() ?? '';
    // Keep historical Jekyll permalinks, including CJK and the spaces around "6k".
    const path = date.replaceAll('-', '/') + '/' + slug.replace(/\s+/g, '-');
    return {
      entry, date, path, url: '/' + path + '/',
      ...entry.data,
      description: entry.data.description || body.split('\n')[0].slice(0, 96),
      minutes: Math.max(1, Math.ceil(body.length / 400)),
    };
  }).sort((a, b) => b.date.localeCompare(a.date));
}

export type Post = Awaited<ReturnType<typeof listPosts>>[number];
