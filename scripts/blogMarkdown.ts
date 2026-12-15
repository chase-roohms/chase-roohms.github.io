import { readFile } from 'node:fs/promises';
import type { Plugin } from 'vite';
import matter from 'gray-matter';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkGfm from 'remark-gfm';
import remarkRehype from 'remark-rehype';
import rehypeRaw from 'rehype-raw';
import rehypeHighlight from 'rehype-highlight';
import { common } from 'lowlight';
import dockerfile from 'highlight.js/lib/languages/dockerfile';
import { visit } from 'unist-util-visit';
import { toString } from 'hast-util-to-string';
import { defaultUrlTransform } from 'react-markdown';
import { urlAttributes } from 'html-url-attributes';
import GithubSlugger from 'github-slugger';
import { blogImages } from './blogImages';

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkRehype, { allowDangerousHtml: true })
  .use(rehypeRaw)
  .use(rehypeHighlight, { languages: { ...common, dockerfile } });

type DescribeImage = ReturnType<typeof blogImages>['describe'];

async function compileArticle(markdown: string, describeImage: DescribeImage, cover?: string) {
  const tree = processor.runSync(processor.parse(markdown));
  const slugger = new GithubSlugger();
  const sections: { id: string; title: string }[] = [];
  const images: Promise<void>[] = [];
  let hasEmbeddedCover = false;

  visit(tree, 'element', (node, _index, parent) => {
    const { tagName, properties } = node;
    // Keep React Markdown's URL handling when compiling the tree ahead of time.
    for (const name of Object.keys(properties)) {
      if (!Object.hasOwn(urlAttributes, name)) continue;
      const tags = urlAttributes[name];
      if (tags === null || tags?.includes(tagName)) {
        properties[name] = defaultUrlTransform(String(properties[name] ?? ''));
      }
    }

    if (tagName === 'h2') {
      const title = toString(node).trim();
      const id = String(properties.id || `section-${slugger.slug(title)}`);
      properties.id = id;
      properties.tabIndex = -1;
      sections.push({ id, title });
    }

    if (tagName !== 'img' || typeof properties.src !== 'string') return;
    const src = properties.src;
    if (src === cover) hasEmbeddedCover = true;
    if (!src.startsWith('/blog-images/')) return;

    // Explicit dimensions keep the scroll position stable as later images load.
    images.push(describeImage(src).then(image => {
      Object.assign(properties, image);
    }));
    properties.loading = src === cover ? 'eager' : 'lazy';
    properties.fetchPriority = src === cover ? 'high' : 'auto';
    if (parent?.type !== 'element' || parent.tagName !== 'a') {
      properties['data-expandable'] = '';
    }
  });

  await Promise.all(images);
  return { tree, sections, hasEmbeddedCover };
}

// Listing routes only need summaries. Article markup, highlighting and heading
// links are compiled together so the static page and hydrated view agree.
export function blogMarkdown(): Plugin[] {
  const { plugin, describe } = blogImages();
  return [plugin, {
    name: 'blog-markdown',
    async load(id) {
      const [file, query] = id.split('?');
      if (!file.endsWith('.md')) return;
      const part = new URLSearchParams(query).get('blog');
      if (part !== 'summary' && part !== 'body') return;

      const { data, content } = matter(await readFile(file, 'utf8'));
      const cover = part === 'summary' && data.image?.startsWith('/blog-images/')
        ? await describe(data.image)
        : undefined;
      const post = part === 'body'
        ? await compileArticle(content, describe, data.image)
        : {
            ...data,
            imageWidth: cover?.width ?? data.imageWidth,
            imageHeight: cover?.height ?? data.imageHeight,
            imageSrcSet: cover?.srcSet,
            topics: data.topics ?? [],
            readingTime: Math.ceil(content.trim().split(/\s+/).length / 200),
          };
      // Source offsets are only useful during compilation.
      return `export default ${JSON.stringify(post, (key, value) => key === 'position' ? undefined : value)}`;
    },
  }];
}
