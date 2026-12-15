import { readdir, readFile, writeFile, mkdir } from 'fs/promises';
import { join, dirname } from 'path';
import { fileURLToPath } from 'url';
import { preview } from 'vite';
import puppeteer from 'puppeteer';
import matter from 'gray-matter';

const __dirname = dirname(fileURLToPath(import.meta.url));
const distPath = join(__dirname, '../dist');
const blogContentPath = join(__dirname, '../src/content/blog');

// Define all static pages to prerender
const staticPages = [
  { route: '/about', output: 'about/index.html' },
  { route: '/projects', output: 'projects/index.html' },
  { route: '/contact', output: 'contact/index.html' },
  { route: '/blog', output: 'blog/index.html' },
  { route: '/', output: 'index.html' },
];

// Get all blog post slugs from markdown files
async function getBlogSlugs() {
  const files = await readdir(blogContentPath);
  const slugs = [];

  for (const file of files) {
    if (file.endsWith('.md')) {
      const content = await readFile(join(blogContentPath, file), 'utf-8');
      const { data } = matter(content);
      if (data.slug) {
        slugs.push(data.slug);
      }
    }
  }

  return slugs;
}

// Prerender a single route with retries
async function prerenderRoute(browser, url, outputPath, retries = 3) {
  console.log(`Prerendering: ${url}`);

  const page = await browser.newPage();
  await page.evaluateOnNewDocument(() => {
    window.__PRERENDER__ = true;
  });
  // Keep live statistics and analytics out of the build.
  await page.setRequestInterception(true);
  page.on('request', request => {
    if (new URL(request.url()).origin === url.origin) request.continue();
    else request.abort();
  });

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      await page.goto(url.href, { waitUntil: 'domcontentloaded', timeout: 30000 });
      await page.waitForFunction(() => {
        const canonical = document.querySelector('link[rel="canonical"]');
        const path = location.pathname.replace(/\/$/, '') + '/';
        return !window.__PRERENDER__ && document.querySelector('#root[data-page] main h1') &&
          canonical && new URL(canonical.href).pathname === path;
      });

      // Get the fully rendered HTML
      const html = await page.content();

      // Create directory if it doesn't exist
      await mkdir(dirname(outputPath), { recursive: true });

      // Write the HTML file
      await writeFile(outputPath, html, 'utf-8');

      console.log(`✓ Saved: ${outputPath}`);
      await page.close();
      return;
    } catch (error) {
      if (attempt < retries) {
        console.log(`  Attempt ${attempt} failed, retrying... (${error.message})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
      } else {
        console.error(`✗ Failed to prerender ${url} after ${retries} attempts:`, error.message);
        await page.close();
        throw error;
      }
    }
  }
}

async function main() {
  console.log('🚀 Starting prerender process...\n');

  // Get all blog slugs
  const slugs = await getBlogSlugs();
  const totalPages = staticPages.length + slugs.length;
  console.log(`Found ${staticPages.length} static pages and ${slugs.length} blog posts to prerender (${totalPages} total)\n`);

  // Use the installed Vite server on a free loopback port. Its SPA fallback
  // serves the original index until every individual page is written.
  const server = await preview({
    preview: { host: '127.0.0.1', port: 0, open: false },
  });
  let browser;
  try {
    const base = server.resolvedUrls.local[0];
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox'],
    });

    for (const slug of slugs) {
      const route = new URL(`/blog/${slug}/`, base);
      await prerenderRoute(browser, route, join(distPath, 'blog', slug, 'index.html'));
    }

    // Home goes last so other routes don't inherit its content or preloads.
    for (const { route, output } of staticPages) {
      await prerenderRoute(browser, new URL(route, base), join(distPath, output));
    }
    console.log(`Total pages prerendered: ${totalPages}`);
  } finally {
    await Promise.all([browser?.close(), server.close()]);
  }
}

main().catch(error => {
  console.error('Prerendering failed:', error);
  process.exitCode = 1;
});
