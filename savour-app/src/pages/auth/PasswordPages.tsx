import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  type ForgotPasswordValues,
  type ResetPasswordValues,
} from '@/schemas/auth'
import { useAuth } from '@/hooks/useAuth'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'
import { PageLoader } from '@/components/ui/Feedback'

export function ForgotPasswordPage() {
  useDocumentTitle('Reset your password')
  const [sent, setSent] = useState(false)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotPasswordValues>({ resolver: zodResolver(forgotPasswordSchema) })

  const onSubmit = async ({ email }: ForgotPasswordValues) => {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}${import.meta.env.BASE_URL}reset-password`,
    })
    if (error) {
      toast.error(error.message)
      return
    }
    setSent(true)
  }

  return (
    <AuthLayout
      title="Forgotten your password?"
      subtitle={sent ? undefined : "It happens. Enter your email and we'll send you a link to choose a new one."}
      footer={
        <Link to="/login" className="font-semibold text-forest-700 hover:underline">
          ← Back to sign in
        </Link>
      }
    >
      {sent ? (
        <div className="card p-6 leading-relaxed text-charcoal-soft">
          If there's a Savour account for that email, a reset link is on its way. It can take a minute or two to arrive.
        </div>
      ) : (
        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <Field label="Email" error={errors.email?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="email" autoComplete="email" {...register('email')} />}
          </Field>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Send reset link
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}

export function ResetPasswordPage() {
  useDocumentTitle('Choose a new password')
  const navigate = useNavigate()
  const { session, initializing } = useAuth()
  // The reset link signs the user in with a recovery session.

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ResetPasswordValues>({ resolver: zodResolver(resetPasswordSchema) })

  const onSubmit = async ({ password }: ResetPasswordValues) => {
    const { error } = await supabase.auth.updateUser({ password })
    if (error) {
      toast.error(error.message)
      return
    }
    toast.success('Password updated. Welcome back.')
    navigate('/', { replace: true })
  }

  if (initializing) return <PageLoader />

  if (!session) {
    return (
      <AuthLayout title="This link has expired." subtitle="Reset links only work once and for a limited time.">
        <Link to="/forgot-password" className="font-semibold text-forest-700 hover:underline">
          Send me a new link →
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Choose a new password." subtitle="Make it one you'll remember.">
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        <Field label="New password" hint="At least 8 characters, with a letter and a number." error={errors.password?.message}>
          {(p) => (
            <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="password" autoComplete="new-password" {...register('password')} />
          )}
        </Field>
        <Field label="Confirm password" error={errors.confirm?.message}>
          {(p) => (
            <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="password" autoComplete="new-password" {...register('confirm')} />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Save new password
        </Button>
      </form>
    </AuthLayout>
  )
}
