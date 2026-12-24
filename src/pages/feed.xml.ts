import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { listPosts, siteName, tagline } from '../lib/posts';

export async function GET(context: APIContext) {
  const posts = await listPosts();
  return rss({
    title: siteName, description: tagline, site: context.site!,
    customData: '<language>zh-CN</language>',
    items: posts.map(({title, description, date, url, tags, entry}) => ({
      title, description, pubDate: new Date(date + 'T00:00:00+08:00'),
      link: url, categories: tags,
      content: entry.rendered?.html.replaceAll('src="/assets/', 'src="https://trumanliu.com/assets/'),
    })),
  });
}
