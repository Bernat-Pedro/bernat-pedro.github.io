import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { Plus, Search } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'
import { Logo } from '@/components/brand/Logo'
import { ButtonLink } from '@/components/ui/Button'
import { UserMenu } from './UserMenu'

const links = [
  { to: '/explore', label: 'Explore' },
  { to: '/categories', label: 'Categories' },
  { to: '/fridge', label: 'Fridge mode' },
]

export function Navbar() {
  const { user, initializing } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [q, setQ] = useState('')
  const [scrolled, setScrolled] = useState(false)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Keep the box in sync with the search on the Explore page.
  useEffect(() => {
    if (location.pathname === '/explore') setQ(new URLSearchParams(location.search).get('q') ?? '')
  }, [location])

  const onSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const term = q.trim()
    navigate(term ? `/explore?q=${encodeURIComponent(term)}` : '/explore')
  }

  return (
    <header
      className={cn(
        'no-print sticky top-0 z-30 border-b transition-colors duration-200',
        scrolled ? 'border-cream-200 bg-cream-100/90 backdrop-blur-md' : 'border-transparent bg-cream-100',
      )}
    >
      <div className="container-page flex h-[68px] items-center gap-6">
        <Link to="/" aria-label="Savour home" className="shrink-0">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 md:flex" aria-label="Main">
          {links.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-4 py-2 text-[15px] font-medium transition',
                  isActive ? 'bg-white text-forest-800 shadow-sm' : 'text-charcoal-soft hover:text-charcoal',
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <form onSubmit={onSearch} role="search" className="ml-auto hidden max-w-sm flex-1 sm:block">
          <label className="relative block">
            <span className="sr-only">Search recipes</span>
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-warm" aria-hidden />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search recipes or ingredients"
              className="h-10 w-full rounded-full border border-cream-300 bg-white pl-10 pr-4 text-sm placeholder:text-stone-light focus:border-forest-500 focus:outline-none focus:ring-4 focus:ring-forest-500/10"
            />
          </label>
        </form>

        <div className="ml-auto flex items-center gap-2 sm:ml-0">
          {initializing ? (
            <div className="h-9 w-24" />
          ) : user ? (
            <>
              <ButtonLink to="/create" size="sm" icon={<Plus className="h-4 w-4" />} className="hidden sm:inline-flex">
                Share a recipe
              </ButtonLink>
              <UserMenu />
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2 text-[15px] font-medium text-charcoal-soft hover:text-charcoal">
                Sign in
              </Link>
              <ButtonLink to="/signup" size="sm">
                Join Savour
              </ButtonLink>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
