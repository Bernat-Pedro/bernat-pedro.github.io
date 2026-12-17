import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { signUpSchema, type SignUpValues } from '@/schemas/auth'
import { isUsernameAvailable } from '@/services/profiles'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'

export function SignupPage() {
  useDocumentTitle('Join Savour')
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [formError, setFormError] = useState<string | null>(null)
  const [sentTo, setSentTo] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema) })

  const onSubmit = async (values: SignUpValues) => {
    setFormError(null)
    try {
      if (!(await isUsernameAvailable(values.username))) {
        setError('username', { message: 'That username is taken — try another.' })
        return
      }
    } catch {
      /* the database will enforce uniqueness anyway */
    }

    const { data, error } = await supabase.auth.signUp({
      email: values.email,
      password: values.password,
      options: {
        data: { username: values.username, display_name: values.displayName },
        emailRedirectTo: `${window.location.origin}${import.meta.env.BASE_URL}`,
      },
    })

    if (error) {
      setFormError(
        error.message.toLowerCase().includes('registered')
          ? 'There is already an account with that email. Try signing in instead.'
          : error.message,
      )
      return
    }

    if (data.session) {
      toast.success(`Welcome to Savour, ${values.displayName}.`)
      navigate(from, { replace: true })
    } else {
      setSentTo(values.email)
    }
  }

  if (sentTo) {
    return (
      <AuthLayout title="Check your inbox." subtitle={`We've sent a confirmation link to ${sentTo}.`}>
        <div className="card flex items-start gap-4 p-6">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-sage-100 text-forest-700">
            <MailCheck className="h-5 w-5" />
          </div>
          <p className="leading-relaxed text-charcoal-soft">
            Click the link in the email to confirm your account, then come back and sign in. If it hasn't arrived in a few minutes, check
            your spam folder.
          </p>
        </div>
        <Link to="/login" className="mt-6 inline-block font-semibold text-forest-700 hover:underline">
          Go to sign in →
        </Link>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout
      title="Join Savour."
      subtitle="Save the recipes you love and share the ones you've made your own."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-forest-700 hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {formError && (
          <div role="alert" className="rounded-xl bg-terracotta-50 px-4 py-3 text-sm text-terracotta-700">
            {formError}
          </div>
        )}
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" error={errors.displayName?.message}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} autoComplete="name" {...register('displayName')} />}
          </Field>
          <Field label="Username" error={errors.username?.message}>
            {(p) => (
              <div className="relative">
                <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-stone-light">@</span>
                <Input
                  id={p.id}
                  aria-describedby={p.describedBy}
                  invalid={p.invalid}
                  autoComplete="username"
                  autoCapitalize="none"
                  className="pl-8"
                  {...register('username')}
                />
              </div>
            )}
          </Field>
        </div>
        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="email" autoComplete="email" {...register('email')} />}
        </Field>
        <Field label="Password" hint="At least 8 characters, with a letter and a number." error={errors.password?.message}>
          {(p) => (
            <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="password" autoComplete="new-password" {...register('password')} />
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create my account
        </Button>
      </form>
    </AuthLayout>
  )
}
