import { supabase } from '@/lib/supabase'
import { ACCEPTED_IMAGE_TYPES } from '@/lib/constants'

type Bucket = 'recipe-images' | 'avatars'

export function validateImage(file: File, maxBytes: number): string | null {
  if (!ACCEPTED_IMAGE_TYPES.includes(file.type)) return 'Please choose a JPG, PNG or WebP image.'
  if (file.size > maxBytes) return `That image is too large — the limit is ${Math.round(maxBytes / 1024 / 1024)} MB.`
  return null
}

/** Uploads into <userId>/<random>.<ext> (matches the storage RLS policy) and returns the public URL. */
export async function uploadImage(bucket: Bucket, userId: string, file: File): Promise<string> {
  const ext = file.type === 'image/png' ? 'png' : file.type === 'image/webp' ? 'webp' : 'jpg'
  const path = `${userId}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, file, {
    cacheControl: '31536000',
    contentType: file.type,
    upsert: false,
  })
  if (error) throw error
  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** Best-effort cleanup of an image we previously uploaded. */
export async function removeImageByUrl(bucket: Bucket, url: string | null | undefined) {
  if (!url) return
  const marker = `/storage/v1/object/public/${bucket}/`
  const idx = url.indexOf(marker)
  if (idx === -1) return
  await supabase.storage.from(bucket).remove([url.slice(idx + marker.length)])
}
