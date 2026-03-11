import { readFile } from 'fs/promises';
import path from 'path';

export async function GET() {
  const logoPath = path.join(process.cwd(), 'public', 'images', 'logo1.jpg');
  const fileBuffer = await readFile(logoPath);

  return new Response(fileBuffer, {
    status: 200,
    headers: {
      'Content-Type': 'image/png',
      'Cache-Control': 'public, max-age=31536000, immutable'
    }
  });
}
