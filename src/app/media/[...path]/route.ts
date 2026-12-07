import { NextRequest } from 'next/server';
import { getSession } from '@/lib/auth';
import { isAssetPublic, readUpload, safeRelativePath } from '@/lib/media';

/**
 * Serves uploaded assets. Published content is public; anything else requires
 * an authenticated admin session. Path traversal is rejected.
 */
export async function GET(_req: NextRequest, ctx: { params: Promise<{ path: string[] }> }) {
  const { path: segments } = await ctx.params;
  const relative = segments.map(decodeURIComponent).join('/');
  const safe = safeRelativePath(relative);
  if (!safe) return new Response('Not found', { status: 404 });

  if (!(await isAssetPublic(safe))) {
    const session = await getSession();
    if (!session) return new Response('Not found', { status: 404 });
  }

  const file = await readUpload(safe);
  if (!file) return new Response('Not found', { status: 404 });

  return new Response(file.body, {
    status: 200,
    headers: {
      'Content-Type': file.mime,
      'Content-Length': String(file.size),
      'Cache-Control': 'private, max-age=3600',
      'X-Content-Type-Options': 'nosniff',
      'Content-Disposition': 'inline',
      ...(safe.endsWith('.svg') ? { 'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'" } : {}),
    },
  });
}
