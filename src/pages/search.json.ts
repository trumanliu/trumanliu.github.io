import { listPosts } from '../lib/posts';

export async function GET() {
  const posts = await listPosts();
  return Response.json(posts.map(({ title, url, date }) => ({
    title, url, date: date.replaceAll('-', '.'),
  })));
}
