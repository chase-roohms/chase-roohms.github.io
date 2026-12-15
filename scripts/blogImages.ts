import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Plugin } from 'vite';

// A 48rem article column needs both phone-sized and high-density sources.
const widths = [384, 640, 768, 1152, 1536, 2304];
const encoding = { quality: 85, smartSubsample: true };

interface BlogImage {
  width: number;
  height: number;
  srcSet?: string;
}

export function blogImages() {
  const variants = new Map<string, () => Promise<Buffer>>();
  let publicDir: string;

  async function describe(src: string): Promise<BlogImage> {
    const input = await readFile(join(publicDir, src));
    const { width, height, format, pages } = await sharp(input).metadata();
    const original = { width, height };
    // Keep vectors and animations intact. Tiny files gain little from resizing.
    if (format === 'svg' || (pages ?? 1) > 1 || input.length < 10 * 1024) return original;

    // The same image can appear in a summary and several articles. Generate
    // each size once and change its URL if the source or encoding changes.
    const id = createHash('sha256').update(input).update(JSON.stringify(encoding)).digest('hex').slice(0, 12);
    const sources = widths.filter(w => w < width * .95).map(w => {
      const url = `/blog-images/sizes/${id}-${w}.webp`;
      variants.set(url, () => sharp(input).resize({ width: w }).webp(encoding).toBuffer());
      return `${url} ${w}w`;
    });

    if (!sources.length) return original;
    sources.push(`${src} ${width}w`);
    return { ...original, srcSet: sources.join(', ') };
  }

  const plugin: Plugin = {
    name: 'blog-images',
    configResolved(config) {
      publicDir = config.publicDir;
    },
    // Serve only requested widths in development, without writing into public/.
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const render = variants.get(req.url ?? '');
        if (!render) return next();
        render().then(buffer => {
          res.setHeader('Content-Type', 'image/webp');
          res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          res.end(buffer);
        }).catch(next);
      });
    },
    async generateBundle() {
      await Promise.all(Array.from(variants, async ([url, render]) => {
        this.emitFile({ type: 'asset', fileName: url.slice(1), source: await render() });
      }));
    },
  };

  return { plugin, describe };
}
