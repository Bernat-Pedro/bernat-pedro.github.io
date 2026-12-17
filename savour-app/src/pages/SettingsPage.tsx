import { useRef, useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { useQueryClient } from '@tanstack/react-query'
import { Camera, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { MAX_AVATAR_BYTES } from '@/lib/constants'
import { supabase } from '@/lib/supabase'
import { errorMessage } from '@/lib/utils'
import { profileSchema, type ProfileValues } from '@/schemas/profile'
import { resetPasswordSchema, type ResetPasswordValues } from '@/schemas/auth'
import { updateProfile } from '@/services/profiles'
import { removeImageByUrl, uploadImage, validateImage } from '@/services/storage'
import type { Profile } from '@/types/recipe'
import { Avatar } from '@/components/ui/Avatar'
import { Button } from '@/components/ui/Button'
import { Field, Input, Textarea } from '@/components/ui/Field'
import { PageLoader } from '@/components/ui/Feedback'

export function SettingsPage() {
  useDocumentTitle('Settings')
  const { profile, user } = useAuth()
  if (!profile || !user) return <PageLoader />

  return (
    <div className="container-page max-w-3xl pt-10">
      <p className="eyebrow">Settings</p>
      <h1 className="mt-2 font-display text-5xl text-charcoal">Your account.</h1>
      <div className="mt-10 space-y-8">
        <ProfileForm profile={profile} />
        <PasswordForm email={user.email ?? ''} />
      </div>
    </div>
  )
}

function ProfileForm({ profile }: { profile: Profile }) {
  const { refreshProfile } = useAuth()
  const qc = useQueryClient()
  const fileRef = useRef<HTMLInputElement>(null)
  const [avatarUrl, setAvatarUrl] = useState(profile.avatar_url)
  const [uploading, setUploading] = useState(false)

  const {
    register,
    handleSubmit,
    watch,
    reset,
    formState: { errors, isSubmitting, isDirty },
  } = useForm<ProfileValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      display_name: profile.display_name,
      username: profile.username,
      bio: profile.bio ?? '',
      location: profile.location ?? '',
      website: profile.website ?? '',
    },
  })

  const bio = watch('bio') ?? ''

  const afterSave = async (oldUsername: string, newUsername: string) => {
    await refreshProfile()
    qc.invalidateQueries({ queryKey: ['profile', oldUsername] })
    qc.invalidateQueries({ queryKey: ['profile', newUsername] })
    qc.invalidateQueries({ queryKey: ['recipes'] })
  }

  const onAvatar = async (file: File | undefined) => {
    if (!file) return
    const problem = validateImage(file, MAX_AVATAR_BYTES)
    if (problem) return toast.error(problem)
    setUploading(true)
    try {
      const url = await uploadImage('avatars', profile.id, file)
      const { error } = await supabase.from('profiles').update({ avatar_url: url }).eq('id', profile.id)
      if (error) throw error
      await removeImageByUrl('avatars', profile.avatar_url).catch(() => {})
      setAvatarUrl(url)
      await afterSave(profile.username, profile.username)
      toast.success('Looking good! Photo updated.')
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't update your photo."))
    } finally {
      setUploading(false)
    }
  }

  const onSubmit = async (values: ProfileValues) => {
    try {
      await updateProfile(profile.id, values)
      await afterSave(profile.username, values.username)
      reset(values)
      toast.success('Profile saved.')
    } catch (e) {
      toast.error(errorMessage(e, "We couldn't save your profile."))
    }
  }

  return (
    <section className="card p-6 sm:p-8">
      <h2 className="font-display text-2xl">Profile</h2>
      <p className="mt-1 text-stone-warm">This is what other cooks see on your recipes and profile page.</p>

      <div className="mt-6 flex items-center gap-5">
        <div className="relative">
          <Avatar src={avatarUrl} name={profile.display_name} size="lg" />
          {uploading && (
            <span className="absolute inset-0 flex items-center justify-center rounded-full bg-white/70">
              <Loader2 className="h-5 w-5 animate-spin text-forest-700" />
            </span>
          )}
        </div>
        <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { onAvatar(e.target.files?.[0]); e.target.value = '' }} aria-label="Upload a profile photo" />
        <Button variant="outline" size="sm" icon={<Camera className="h-4 w-4" />} onClick={() => fileRef.current?.click()} disabled={uploading}>
          Change photo
        </Button>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-8 space-y-5">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Name" error={errors.display_name?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} {...register('display_name')} />}
          </Field>
          <Field label="Username" hint="Your profile link ends in /cooks/ followed by this." error={errors.username?.message}>
            {(p) => (
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-light">@</span>
                <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} autoCapitalize="none" className="pl-8" {...register('username')} />
              </div>
            )}
          </Field>
        </div>
        <Field label="Bio" optional hint={`${bio.length}/280`} error={errors.bio?.message}>
          {(p) => (
            <Textarea
              id={p.id}
              aria-describedby={p.describedBy}
              invalid={p.invalid}
              rows={3}
              maxLength={280}
              placeholder="Weeknight cook, weekend baker. Always chasing the perfect sourdough."
              {...register('bio')}
            />
          )}
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Location" optional error={errors.location?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} placeholder="Barcelona, Spain" {...register('location')} />}
          </Field>
          <Field label="Website" optional error={errors.website?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="url" placeholder="https://" {...register('website')} />}
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" loading={isSubmitting} disabled={!isDirty}>
            Save profile
          </Button>
        </div>
      </form>
    </section>
  )
}

function PasswordForm({ email }: { email: string }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) })

  const onSubmit = async ({ password }: ResetPasswordValues) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) return toast.error(error.message)
    reset({ password: '', confirm: '' })
    toast.success('Password changed.')
  }

  return (
    <section className="card p-6 sm:p-8">
      <h2 className="font-display text-2xl">Sign-in</h2>
      <p className="mt-1 text-stone-warm">
        You sign in with <span className="font-semibold text-charcoal">{email}</span>.
      </p>
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5">
        <input type="text" autoComplete="username" value={email} readOnly hidden />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="New password" error={errors.password?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="password" autoComplete="new-password" {...register('password')} />}
          </Field>
          <Field label="Confirm new password" error={errors.confirm?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="password" autoComplete="new-password" {...register('confirm')} />}
          </Field>
        </div>
        <div className="flex justify-end">
          <Button type="submit" variant="outline" loading={isSubmitting}>
            Change password
          </Button>
        </div>
      </form>
    </section>
  )
}
