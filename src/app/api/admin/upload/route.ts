import { NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';
import { checkAdminAuth } from '@/lib/auth';

export const dynamic = 'force-dynamic';

const MAX_BYTES = 8 * 1024 * 1024;

/** Real file type from the first bytes. The browser's claimed type and the file name are ignored. */
function sniffImage(b: Buffer): { mime: string; ext: string } | null {
  const ascii = (start: number, end: number) => b.subarray(start, end).toString('latin1');
  if (b.length >= 3 && b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return { mime: 'image/jpeg', ext: 'jpg' };
  if (b.length >= 8 && b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { mime: 'image/png', ext: 'png' };
  if (b.length >= 6 && /^GIF8[79]a$/.test(ascii(0, 6))) return { mime: 'image/gif', ext: 'gif' };
  if (b.length >= 12 && ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return { mime: 'image/webp', ext: 'webp' };
  if (b.length >= 12 && ascii(4, 8) === 'ftyp' && /^(avif|avis)$/.test(ascii(8, 12))) return { mime: 'image/avif', ext: 'avif' };
  return null;
}

function safeFolder(raw: unknown): string {
  const f = typeof raw === 'string' ? raw : '';
  const clean = f
    .split('/')
    .map((part) => part.toLowerCase().replace(/[^a-z0-9_-]/g, ''))
    .filter((part) => part && part !== '..')
    .slice(0, 3)
    .join('/');
  return clean || 'uploads';
}

export async function POST(req: Request) {
  if (!(await checkAdminAuth())) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  try {
    const formData = await req.formData();
    const file = formData.get('file');
    if (!(file instanceof Blob)) return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    if (file.size > MAX_BYTES) return NextResponse.json({ error: 'Images must be 8 MB or smaller.' }, { status: 413 });

    const buffer = Buffer.from(await file.arrayBuffer());
    const kind = sniffImage(buffer);
    if (!kind) {
      return NextResponse.json({ error: 'Only JPG, PNG, WebP, AVIF and GIF images can be uploaded.' }, { status: 415 });
    }

    const original = 'name' in file && typeof file.name === 'string' ? file.name : 'image';
    const base = original.replace(/\.[^.]*$/, '').toLowerCase().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60) || 'image';
    const path = `${safeFolder(formData.get('folder'))}/${Date.now()}-${base}.${kind.ext}`;

    const { data, error } = await supabaseAdmin.storage.from('public-images').upload(path, buffer, {
      contentType: kind.mime,
      upsert: false,
      cacheControl: '31536000',
    });
    if (error) throw error;

    const { data: pub } = supabaseAdmin.storage.from('public-images').getPublicUrl(data.path);
    return NextResponse.json({ success: true, url: pub.publicUrl, path: data.path });
  } catch (error) {
    console.error('Upload error:', error);
    return NextResponse.json({ error: error instanceof Error ? error.message : 'Upload failed' }, { status: 500 });
  }
}
