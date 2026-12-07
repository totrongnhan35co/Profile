import 'server-only';
import { randomUUID } from 'node:crypto';
import { mkdir, readFile, stat, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { del, get as getBlob, put as putBlob } from '@vercel/blob';
import { execute, queryOne } from './db';

export const UPLOAD_DIR = path.join(process.cwd(), 'storage', 'uploads');
export const MAX_UPLOAD_BYTES = process.env.VERCEL ? 4 * 1024 * 1024 : 6 * 1024 * 1024;

const ALLOWED: Record<string, string> = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/webp': 'webp',
  'image/avif': 'avif',
  'image/svg+xml': 'svg',
  'application/pdf': 'pdf',
};

export class UploadError extends Error {}

function isVercelBlobEnabled(): boolean {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
}

function blobAccess(): 'private' | 'public' {
  return (process.env.BLOB_ACCESS ?? 'private').trim().toLowerCase() === 'public' ? 'public' : 'private';
}

function inferMimeFromPath(filePath: string): string {
  const ext = path.extname(filePath).slice(1).toLowerCase();
  return (
    Object.entries(ALLOWED).find(([, e]) => e === ext)?.[0] ??
    (ext === 'pdf' ? 'application/pdf' : 'application/octet-stream')
  );
}

/** Normalises a stored path so it can never escape the upload directory. */
export function safeRelativePath(input: string): string | null {
  const cleaned = input.replace(/\\/g, '/').replace(/^\/+/, '');
  if (!cleaned || cleaned.includes('..') || !/^[a-zA-Z0-9/_\-.]+$/.test(cleaned)) return null;
  return cleaned;
}

export function absolutePath(relative: string): string | null {
  const safe = safeRelativePath(relative);
  if (!safe) return null;
  const target = path.resolve(UPLOAD_DIR, safe);
  if (!target.startsWith(path.resolve(UPLOAD_DIR) + path.sep)) return null;
  return target;
}

export async function saveUpload(file: File): Promise<{ storagePath: string; id: string }> {
  if (!file || typeof file === 'string') throw new UploadError('Không có tệp tin');
  const ext = ALLOWED[file.type];
  if (!ext) throw new UploadError('Định dạng tệp không được hỗ trợ');
  if (file.size <= 0) throw new UploadError('Tệp tin rỗng');
  if (file.size > MAX_UPLOAD_BYTES) {
    const limitMb = Math.round(MAX_UPLOAD_BYTES / (1024 * 1024));
    throw new UploadError(`Tệp tin vượt quá ${limitMb}MB`);
  }

  const now = new Date();
  const folder = `${now.getFullYear()}/${String(now.getMonth() + 1).padStart(2, '0')}`;
  const name = `${randomUUID()}.${ext}`;
  const relative = `${folder}/${name}`;
  const bytes = Buffer.from(await file.arrayBuffer());

  if (isVercelBlobEnabled()) {
    try {
      await putBlob(relative, bytes, {
        access: blobAccess(),
        addRandomSuffix: false,
        contentType: file.type,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : '';
      if (/private|public|access/i.test(msg)) {
        throw new UploadError(
          'Chế độ Vercel Blob (Private/Public) không khớp. Hãy dùng Private Blob hoặc đặt BLOB_ACCESS=public trong Vercel Env.'
        );
      }
      throw new UploadError('Không thể lưu tệp lên Vercel Blob Storage.');
    }
  } else if (process.env.VERCEL) {
    throw new UploadError(
      'Chưa kết nối Vercel Blob Storage. Vào Vercel Dashboard → Storage → Create Blob (Private) rồi Redeploy.'
    );
  } else {
    const target = absolutePath(relative);
    if (!target) throw new UploadError('Đường dẫn không hợp lệ');
    await mkdir(path.dirname(target), { recursive: true });
    await writeFile(target, bytes);
  }

  const result = await execute(
    `INSERT INTO media (storage_path, original_name, mime_type, byte_size)
     VALUES (?, ?, ?, ?)`,
    [relative, file.name.slice(0, 255), file.type, file.size]
  );

  const row = await queryOne<{ id: string }>(`SELECT id FROM media WHERE storage_path = ?`, [relative]);
  if (!row) throw new UploadError('Không thể lưu thông tin tệp');
  return { storagePath: relative, id: result.insertId ? row.id : row.id };
}

export async function readUpload(relative: string): Promise<{
  body: BodyInit;
  mime: string;
  size: number;
} | null> {
  const safe = safeRelativePath(relative);
  if (!safe) return null;

  if (isVercelBlobEnabled()) {
    try {
      const result = await getBlob(safe, { access: blobAccess(), useCache: false });
      if (!result || result.statusCode !== 200 || !result.stream) return null;
      return {
        body: result.stream,
        mime: result.blob.contentType || inferMimeFromPath(safe),
        size: result.blob.size,
      };
    } catch {
      return null;
    }
  }

  const target = absolutePath(safe);
  if (!target) return null;
  try {
    const info = await stat(target);
    if (!info.isFile()) return null;
    const buffer = await readFile(target);
    return {
      body: new Uint8Array(buffer),
      mime: inferMimeFromPath(target),
      size: info.size,
    };
  } catch {
    return null;
  }
}

export async function deleteUpload(relative: string): Promise<void> {
  const safe = safeRelativePath(relative);
  if (!safe) return;

  if (isVercelBlobEnabled()) {
    try {
      await del(safe);
    } catch {
      /* blob already gone */
    }
    return;
  }

  const target = absolutePath(safe);
  if (!target) return;
  try {
    await unlink(target);
  } catch {
    /* file already gone */
  }
}

/**
 * A stored asset is publicly readable when it belongs to published content
 * (project cover/gallery, demo preview, profile avatar/CV, OG image).
 * Otherwise it requires an authenticated admin session.
 */
export async function isAssetPublic(relative: string): Promise<boolean> {
  const publicRefs = [
    `SELECT 1 FROM projects p WHERE p.cover_path = ? AND p.publication_status='published' AND p.deleted_at IS NULL`,
    `SELECT 1 FROM project_media m JOIN projects p ON p.id = m.project_id
      WHERE m.storage_path = ? AND p.publication_status='published' AND p.deleted_at IS NULL`,
    `SELECT 1 FROM demos d LEFT JOIN projects p ON p.id = d.project_id
      WHERE d.preview_path = ? AND d.publication_status='published'
        AND (d.project_id IS NULL OR (p.publication_status='published' AND p.deleted_at IS NULL))`,
    `SELECT 1 FROM profiles WHERE avatar_path = ? OR cv_path = ?`,
    `SELECT 1 FROM site_settings WHERE setting_key = 'og_image_path' AND setting_value = ?`,
  ];
  const params: unknown[] = [relative, relative, relative, relative, relative];
  for (const sql of publicRefs) {
    const row = await queryOne<{ 1: number }>(sql, params.slice(0, (sql.match(/\?/g) ?? []).length));
    if (row) return true;
  }
  return false;
}
