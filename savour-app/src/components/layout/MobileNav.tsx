import { NavLink } from 'react-router-dom'
import { Bookmark, Compass, Home, Plus, User } from 'lucide-react'
import { useAuth } from '@/hooks/useAuth'
import { cn } from '@/lib/utils'

/** Thumb-friendly bottom navigation on small screens. */
export function MobileNav() {
  const { profile } = useAuth()
  const items = [
    { to: '/', label: 'Home', icon: Home, end: true },
    { to: '/explore', label: 'Explore', icon: Compass },
    { to: '/create', label: 'Share', icon: Plus, primary: true },
    { to: '/saved', label: 'Cookbook', icon: Bookmark },
    { to: profile ? `/cooks/${profile.username}` : '/login', label: profile ? 'Profile' : 'Sign in', icon: User },
  ]

  return (
    <nav
      aria-label="Mobile"
      className="no-print fixed inset-x-0 bottom-0 z-30 border-t border-cream-200 bg-white/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden"
    >
      <ul className="grid grid-cols-5">
        {items.map(({ to, label, icon: Icon, end, primary }) => (
          <li key={label}>
            <NavLink
              to={to}
              end={end}
              className={({ isActive }) =>
                cn('flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium', isActive ? 'text-forest-700' : 'text-stone-warm')
              }
            >
              {primary ? (
                <span className="-mt-1 flex h-9 w-9 items-center justify-center rounded-full bg-forest-700 text-cream-50 shadow-card">
                  <Icon className="h-5 w-5" aria-hidden />
                </span>
              ) : (
                <Icon className="h-5 w-5" aria-hidden />
              )}
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  )
}
