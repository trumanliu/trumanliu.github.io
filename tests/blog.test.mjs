import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const read = path => readFileSync('dist/' + path, 'utf8');
const posts = JSON.parse(read('search.json'));
const urls = posts.map(post => post.url);

test('production site and navigation', () => {
  assert.equal(read('CNAME').trim(), 'trumanliu.com');
  const home = read('index.html');
  assert.match(home, /碳基漫游/);
  assert.match(home, /xinhuan\.webp/);
  assert.doesNotMatch(home, /noindex|TrumanTalk|lake-road/);
  assert.ok(existsSync('dist/pagefind/pagefind.js'));
  for (const path of ['', 'lab/', 'about/', 'archive/', 'tags/', ...urls]) {
    const html = read(path + 'index.html');
    for (const [, href] of html.matchAll(/(?:href|src)="(\/[^"]*)"/g)) {
      const target = decodeURIComponent(new URL(href, 'https://trumanliu.com').pathname);
      const file = target.endsWith('/') ? target + 'index.html' : target;
      assert.ok(existsSync('dist' + file), path + ' missing ' + file);
    }
  }
});

test('old links, RSS, archive and search agree with published articles', () => {
  for (const url of [
    '/2021/03/09/这几天的面试/',
    '/2019/09/10/健身减脂第一篇-你想要什么样的身材/',
    '/2019/08/12/买一台-6k-的二手车是一种什么样的体验/',
  ]) assert.ok(urls.includes(url), url);
  assert.equal(new Set(urls).size, posts.length);
  const feed = read('feed.xml');
  assert.equal((feed.match(/<item>/g) || []).length, posts.length);
  for (const {url, title} of posts) {
    assert.ok(read(url + 'index.html').includes('data-pagefind-body'));
    assert.ok(read('archive/index.html').includes(title));
    assert.ok(feed.includes('<link>' + new URL(url, 'https://trumanliu.com').href + '</link>'));
  }
  assert.ok(!urls.some(url => url.startsWith('/2018/01/03/ElasticSearch-')));
  for (const file of ['index.html','archive/index.html','tags/index.html','feed.xml','search.json','sitemap.xml']) {
    assert.doesNotMatch(read(file), /ElasticSearch-readOnly/i);
  }
});
