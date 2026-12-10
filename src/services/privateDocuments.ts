// src/services/privateDocuments.ts
// مستندات الهوية والتراخيص: بتترفع على bucket خاص (identity-docs) وبتتقرا
// برابط موقّع قصير الأجل للموظف صاحب المستند أو المدير العام بس.
// القواعد نفسها مفروضة في قاعدة البيانات؛ ده الغلاف اللي بيستخدمه الفورم.
import { hasConfiguredSupabase, supabase } from '../lib/supabase';

export const IDENTITY_BUCKET = 'identity-docs';
export const IDENTITY_PREFIX = 'identity-docs:';

export type DocumentKind =
  | 'id-card'
  | 'commercial-register'
  | 'driver-license'
  | 'vehicle-license'
  | 'call-center-id'
  | 'call-center-docs'
  | 'other';

export type DocumentRow = {
  id: string;
  owner_user_id: string;
  kind: string;
  storage_path: string;
  status: string;
  created_at: string;
};

const extensionForMime = (mime: string): string => {
  if (mime.includes('png')) return 'png';
  if (mime.includes('webp')) return 'webp';
  if (mime.includes('pdf')) return 'pdf';
  return 'jpg';
};

const dataUrlToBlob = (dataUrl: string): Blob => {
  const match = /^data:([^;,]+)?(;base64)?,(.*)$/s.exec(dataUrl);
  if (!match) throw new Error('bad_data_url');
  const mime = match[1] || 'image/jpeg';
  const payload = match[3] || '';
  if (!match[2]) return new Blob([decodeURIComponent(payload)], { type: mime });
  const binary = atob(payload);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return new Blob([bytes], { type: mime });
};

export const isPrivateDocumentValue = (value: string): boolean =>
  typeof value === 'string' && value.startsWith(IDENTITY_PREFIX);

export const documentStoragePath = (value: string): string =>
  isPrivateDocumentValue(value) ? value.slice(IDENTITY_PREFIX.length) : value;

// بيرفع المستند باسم مستخدم مسجل دخول، جوه فولدره هو، وبيرجع مسار مخزّن
// (مش رابط). لو مفيش جلسة، بيرفض بدل ما يرفع باسم الزائر.
export const uploadIdentityDocument = async (
  fileOrDataUrl: File | string,
  kind: DocumentKind = 'other'
): Promise<string> => {
  if (!hasConfiguredSupabase) throw new Error('not_configured');

  const { data: userData, error: userError } = await supabase.auth.getUser();
  const userId = userData?.user?.id;
  if (userError || !userId) throw new Error('auth_required');

  const blob =
    typeof fileOrDataUrl === 'string' ? dataUrlToBlob(fileOrDataUrl) : fileOrDataUrl;
  if (!blob || !blob.size) throw new Error('empty_file');

  const mime = blob.type || 'image/jpeg';
  const path = `${userId}/${kind}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}.${extensionForMime(mime)}`;

  const { error: uploadError } = await supabase.storage
    .from(IDENTITY_BUCKET)
    .upload(path, blob, { contentType: mime, cacheControl: '60', upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const { error: rowError } = await supabase.from('partner_documents').insert({
    owner_user_id: userId,
    kind,
    storage_path: path,
    original_name: typeof fileOrDataUrl === 'string' ? null : fileOrDataUrl.name,
    mime_type: mime,
    byte_size: blob.size,
  });

  if (rowError) throw new Error(rowError.message);

  return `${IDENTITY_PREFIX}${path}`;
};

// رابط موقّع قصير الأجل (دقيقة افتراضياً). الصلاحية على القراءة مفروضة في
// قاعدة البيانات: صاحب المستند أو المدير العام، وغيرهم ما يقدرش يوقّع.
export const signDocumentUrl = async (
  value: string,
  seconds = 60
): Promise<string | null> => {
  if (!hasConfiguredSupabase) return null;
  const path = documentStoragePath(value);
  if (!path) return null;
  const { data, error } = await supabase.storage
    .from(IDENTITY_BUCKET)
    .createSignedUrl(path, seconds);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
};

export const listMyDocuments = async (): Promise<{
  rows: DocumentRow[];
  error: string | null;
}> => {
  if (!hasConfiguredSupabase) return { rows: [], error: 'not_configured' };
  try {
    const { data, error } = await supabase
      .from('partner_documents')
      .select('id,owner_user_id,kind,storage_path,status,created_at')
      .order('created_at', { ascending: false })
      .limit(100);
    if (error) return { rows: [], error: error.message };
    return { rows: (data || []) as DocumentRow[], error: null };
  } catch (err) {
    return { rows: [], error: err instanceof Error ? err.message : 'network' };
  }
};
