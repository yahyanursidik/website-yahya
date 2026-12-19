import sharp from 'sharp';
import type { APIRoute } from 'astro';

export const prerender = true;

export const GET: APIRoute = async () => {
  // Use the game’s boat (row 3, column 2) without loading all nine illustrations.
  const sheet = sharp('public/images/hijaiyah/pulau.webp');
  const { width, height } = await sheet.metadata();
  const cell = Math.floor(width / 3);
  const bytes = await sheet.extract({ left: cell, top: height - cell, width: cell, height: cell })
    .resize(152).webp({ quality: 88 }).toBuffer();
  return new Response(new Uint8Array(bytes), { headers: { 'Content-Type': 'image/webp' } });
};
