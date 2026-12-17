import { Link } from 'react-router-dom'
import { useCategories } from '@/hooks/useRecipes'
import { Logo } from '@/components/brand/Logo'

export function Footer() {
  const { data: categories } = useCategories()
  return (
    <footer className="no-print mt-24 bg-forest-900 pb-24 pt-16 text-cream-200 md:pb-12">
      <div className="container-page">
        <div className="grid gap-12 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo tone="light" />
            <p className="mt-4 max-w-xs text-pretty leading-relaxed text-cream-200/75">
              A community of home cooks sharing the recipes they love — and the stories behind them.
            </p>
          </div>
          <FooterColumn title="Discover">
            <FooterLink to="/explore">Explore recipes</FooterLink>
            <FooterLink to="/explore?sort=popular">Most loved</FooterLink>
            <FooterLink to="/explore?sort=quickest">Quick & easy</FooterLink>
            <FooterLink to="/fridge">Fridge mode</FooterLink>
            <FooterLink to="/categories">All categories</FooterLink>
          </FooterColumn>
          <FooterColumn title="Categories">
            {categories?.slice(0, 5).map((c) => (
              <FooterLink key={c.id} to={`/explore?category=${c.slug}`}>
                {c.name}
              </FooterLink>
            ))}
          </FooterColumn>
          <FooterColumn title="Your kitchen">
            <FooterLink to="/create">Share a recipe</FooterLink>
            <FooterLink to="/saved">Your cookbook</FooterLink>
            <FooterLink to="/my-recipes">Your recipes</FooterLink>
            <FooterLink to="/settings">Settings</FooterLink>
          </FooterColumn>
        </div>
        <div className="mt-14 flex flex-col gap-3 border-t border-cream-50/10 pt-6 text-sm text-cream-200/60 sm:flex-row sm:justify-between">
          <p>
            © {new Date().getFullYear()} Savour. Made with care for people who love to cook. Part of{' '}
            <a href="/" className="underline decoration-cream-200/30 underline-offset-4 hover:text-cream-50">
              bernatpedro.com
            </a>
            .
          </p>
          <p className="font-display italic">Cook something good today.</p>
        </div>
      </div>
    </footer>
  )
}

function FooterColumn({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="text-xs font-semibold uppercase tracking-[0.16em] text-sage-300" style={{ fontFamily: 'inherit' }}>
        {title}
      </h3>
      <ul className="mt-4 space-y-2.5">{children}</ul>
    </div>
  )
}

function FooterLink({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <li>
      <Link to={to} className="text-cream-200/80 transition hover:text-cream-50">
        {children}
      </Link>
    </li>
  )
}
