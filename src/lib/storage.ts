import { supabase } from './supabase';

// EAGLE file storage. Files are uploaded to Supabase Storage instead of being
// embedded as base64 in the workspace record. The private buckets are guarded
// by RLS; a long-lived signed URL is stored in the record so existing image and
// link rendering keeps working without a per-view signature exchange.

const STARTUP_BUCKET = 'startup-assets';
const PROFILE_BUCKET = 'profile-assets';
const ONE_YEAR_SECONDS = 60 * 60 * 24 * 365;

async function uploadFile(bucket: string, folder: string, file: File): Promise<string> {
  const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, '_').slice(-80);
  const path = `${folder}/${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;

  const { error: uploadError } = await supabase.storage.from(bucket).upload(path, file, {
    contentType: file.type,
    upsert: false,
  });
  if (uploadError) throw new Error(uploadError.message);

  const { data, error: urlError } = await supabase.storage
    .from(bucket)
    .createSignedUrl(path, ONE_YEAR_SECONDS);
  if (urlError || !data) throw new Error(urlError?.message || 'Could not create a file link.');

  return data.signedUrl;
}

export const uploadStartupFile = (startupId: string, file: File): Promise<string> =>
  uploadFile(STARTUP_BUCKET, startupId, file);

export const uploadProfileFile = (userId: string, file: File): Promise<string> =>
  uploadFile(PROFILE_BUCKET, userId, file);
