import { supabase } from '@/lib/supabase'
import type { ProfileValues } from '@/schemas/profile'
import type { Profile, ProfileStats } from '@/types/recipe'

export async function fetchProfileById(id: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('id', id).maybeSingle()
  if (error) throw error
  return data
}

export async function fetchProfileByUsername(username: string): Promise<Profile | null> {
  const { data, error } = await supabase.from('profiles').select('*').eq('username', username.toLowerCase()).maybeSingle()
  if (error) throw error
  return data
}

export async function isUsernameAvailable(username: string, exceptId?: string): Promise<boolean> {
  const { data, error } = await supabase.from('profiles').select('id').eq('username', username.toLowerCase()).maybeSingle()
  if (error) throw error
  return !data || data.id === exceptId
}

export async function fetchProfileStats(id: string): Promise<ProfileStats> {
  const [recipes, followers, following] = await Promise.all([
    supabase.from('recipes').select('id', { count: 'exact', head: true }).eq('author_id', id).eq('status', 'published'),
    supabase.from('follows').select('follower_id', { count: 'exact', head: true }).eq('following_id', id),
    supabase.from('follows').select('following_id', { count: 'exact', head: true }).eq('follower_id', id),
  ])
  for (const r of [recipes, followers, following]) if (r.error) throw r.error
  return { recipes: recipes.count ?? 0, followers: followers.count ?? 0, following: following.count ?? 0 }
}

export async function updateProfile(id: string, values: ProfileValues & { avatar_url?: string | null }) {
  const { data, error } = await supabase
    .from('profiles')
    .update({
      display_name: values.display_name,
      username: values.username.toLowerCase(),
      bio: values.bio || null,
      location: values.location || null,
      website: values.website || null,
      ...(values.avatar_url !== undefined ? { avatar_url: values.avatar_url } : {}),
    })
    .eq('id', id)
    .select()
    .single()
  if (error) {
    if (error.code === '23505') throw new Error('That username is already taken.')
    throw error
  }
  return data
}

export async function isFollowing(followerId: string, followingId: string): Promise<boolean> {
  const { data, error } = await supabase
    .from('follows')
    .select('follower_id')
    .eq('follower_id', followerId)
    .eq('following_id', followingId)
    .maybeSingle()
  if (error) throw error
  return Boolean(data)
}

export async function setFollowing(followerId: string, followingId: string, follow: boolean) {
  const { error } = follow
    ? await supabase.from('follows').upsert({ follower_id: followerId, following_id: followingId }, { ignoreDuplicates: true })
    : await supabase.from('follows').delete().eq('follower_id', followerId).eq('following_id', followingId)
  if (error) throw error
}
