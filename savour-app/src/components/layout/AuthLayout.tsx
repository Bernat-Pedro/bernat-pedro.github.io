import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Logo, LogoMark } from '@/components/brand/Logo'

export function AuthLayout({ title, subtitle, children, footer }: { title: string; subtitle?: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      {/* brand panel */}
      <aside className="relative hidden overflow-hidden bg-forest-800 p-12 text-cream-100 lg:flex lg:flex-col">
        <Link to="/" aria-label="Savour home">
          <Logo tone="light" />
        </Link>
        <svg className="absolute -bottom-40 -right-40 h-[560px] w-[560px] text-forest-700" viewBox="0 0 200 200" aria-hidden>
          <circle cx="100" cy="100" r="98" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="76" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="54" fill="none" stroke="currentColor" strokeWidth="1" />
          <circle cx="100" cy="100" r="32" fill="none" stroke="currentColor" strokeWidth="1" />
        </svg>
        <div className="relative mt-auto max-w-md">
          <LogoMark tone="light" className="mb-8 h-12 w-12" />
          <p className="font-display text-4xl leading-tight text-cream-50">
            “The best recipes are the ones that get passed on.”
          </p>
          <p className="mt-5 text-cream-200/70">
            Join home cooks sharing the dishes they make on repeat — from weeknight dinners to the cake everyone asks for.
          </p>
        </div>
      </aside>

      {/* form */}
      <main className="flex flex-col px-6 py-8 sm:px-12">
        <Link to="/" className="lg:hidden" aria-label="Savour home">
          <Logo />
        </Link>
        <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center py-12 animate-fade-up">
          <h1 className="font-display text-4xl text-charcoal sm:text-[2.75rem]">{title}</h1>
          {subtitle && <p className="mt-3 text-lg text-stone-warm">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 text-center text-stone-warm">{footer}</div>}
        </div>
      </main>
    </div>
  )
}
