import { readdir } from 'node:fs/promises';
import sharp from 'sharp';
import type { APIRoute } from 'astro';

export const prerender = true;

export async function getStaticPaths() {
  const paths = [];
  for (const folder of ['books', 'portfolio']) {
    const files = await readdir(`public/images/${folder}`);
    for (const file of files) {
      if (!/\.(png|webp|jpe?g)$/i.test(file)) continue;
      paths.push({ params: { image: `${folder}/${file}` } });
    }
  }
  return paths;
}

export const GET: APIRoute = async ({ params }) => {
  const image = sharp(`public/images/${params.image}`);
  const book = params.image?.startsWith('books/');
  const { width, height } = await image.metadata();
  // Three supplied covers are full spreads with the front on the right.
  if (book && width > height) {
    const half = Math.floor(width / 2);
    image.extract({ left: width - half, top: 0, width: half, height });
  }
  const bytes = await image.resize({ width: book ? 480 : 848, withoutEnlargement: true })
    .webp({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
};
