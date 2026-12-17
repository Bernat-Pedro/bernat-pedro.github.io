import { isRouteErrorResponse, useRouteError } from 'react-router-dom'
import { CookingPot } from 'lucide-react'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { Logo } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'

export function NotFoundPage() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-page flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <CookingPot className="h-14 w-14 text-sage-400" strokeWidth={1.3} />
      <p className="mt-6 eyebrow">404</p>
      <h1 className="mt-2 font-display text-5xl text-charcoal">This page has gone cold.</h1>
      <p className="mt-3 max-w-md text-lg text-stone-warm">We looked in every cupboard, but couldn't find what you were after.</p>
      <div className="mt-8 flex gap-3">
        <ButtonLink to="/">Back home</ButtonLink>
        <ButtonLink to="/explore" variant="outline">
          Explore recipes
        </ButtonLink>
      </div>
    </div>
  )
}

export function RouteErrorPage() {
  const error = useRouteError()
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-cream-100 px-6 text-center">
      <Logo />
      <h1 className="mt-10 font-display text-4xl text-charcoal">Something boiled over.</h1>
      <p className="mt-3 max-w-md text-stone-warm">An unexpected error stopped this page from loading. Refreshing usually sorts it out.</p>
      <button onClick={() => window.location.reload()} className="mt-8 rounded-full bg-forest-700 px-6 py-3 font-semibold text-cream-50 hover:bg-forest-800">
        Refresh the page
      </button>
    </div>
  )
}

/** Shown in development when .env hasn't been filled in yet. */
export function SetupRequiredPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-cream-100 px-6">
      <div className="card max-w-xl p-8 sm:p-10">
        <Logo />
        <h1 className="mt-8 font-display text-3xl text-charcoal">Almost ready to cook.</h1>
        <p className="mt-3 leading-relaxed text-stone-warm">Savour needs your Supabase project details before it can start.</p>
        <ol className="mt-6 list-decimal space-y-3 pl-5 text-charcoal-soft">
          <li>
            Run <code className="rounded bg-cream-200 px-1.5 py-0.5 text-sm">supabase/migrations/…_savour_schema.sql</code>, then{' '}
            <code className="rounded bg-cream-200 px-1.5 py-0.5 text-sm">supabase/seed.sql</code> in the Supabase SQL editor.
          </li>
          <li>
            Copy your project URL and publishable (anon) key from <em>Project Settings → API</em> into{' '}
            <code className="rounded bg-cream-200 px-1.5 py-0.5 text-sm">savour-config.js</code>.
          </li>
          <li>Commit, push, and refresh this page.</li>
        </ol>
      </div>
    </div>
  )
}
