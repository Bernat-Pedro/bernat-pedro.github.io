import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff } from 'lucide-react'
import { toast } from 'sonner'
import { supabase } from '@/lib/supabase'
import { signInSchema, type SignInValues } from '@/schemas/auth'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { AuthLayout } from '@/components/layout/AuthLayout'
import { Button } from '@/components/ui/Button'
import { Field, Input } from '@/components/ui/Field'

export function LoginPage() {
  useDocumentTitle('Sign in')
  const navigate = useNavigate()
  const location = useLocation()
  const from = (location.state as { from?: string } | null)?.from ?? '/'
  const [showPassword, setShowPassword] = useState(false)
  const [formError, setFormError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema) })

  const onSubmit = async (values: SignInValues) => {
    setFormError(null)
    const { error } = await supabase.auth.signInWithPassword(values)
    if (error) {
      setFormError(
        error.message.toLowerCase().includes('email not confirmed')
          ? 'Please confirm your email first — check your inbox for the link we sent.'
          : "That email and password don't match. Please try again.",
      )
      return
    }
    toast.success('Welcome back to Savour.')
    navigate(from, { replace: true })
  }

  return (
    <AuthLayout
      title="Welcome back."
      subtitle="Sign in to your kitchen."
      footer={
        <>
          New to Savour?{' '}
          <Link to="/signup" state={location.state} className="font-semibold text-forest-700 hover:underline">
            Create an account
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
        <Field label="Email" error={errors.email?.message}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="email" autoComplete="email" {...register('email')} />}
        </Field>
        <Field
          label={
            <span className="flex w-full justify-between">
              Password
              <Link to="/forgot-password" className="text-sm font-medium text-forest-700 hover:underline">
                Forgot it?
              </Link>
            </span>
          }
          error={errors.password?.message}
        >
          {(p) => (
            <div className="relative">
              <Input
                id={p.id}
                aria-describedby={p.describedBy}
                invalid={p.invalid}
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                className="pr-12"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1.5 text-stone-warm hover:text-charcoal"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
          )}
        </Field>
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Sign in
        </Button>
      </form>
    </AuthLayout>
  )
}
