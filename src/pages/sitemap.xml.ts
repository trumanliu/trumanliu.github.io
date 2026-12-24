import type { APIContext } from 'astro';
import { listPosts } from '../lib/posts';

export async function GET({ site }: APIContext) {
  const posts = await listPosts();
  const urls = ['/', '/lab/', '/about/', '/tags/', '/archive/', ...posts.map(p => p.url)];
  const entries = urls.map(url => '<url><loc>' + new URL(url, site).href.replaceAll('&', '&amp;') + '</loc></url>');
  return new Response('<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + entries.join('') + '</urlset>', { headers: {'Content-Type': 'application/xml'} });
}
