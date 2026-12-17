import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { BookOpen, Bookmark, LogOut, Settings, User } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { Avatar } from '@/components/ui/Avatar'

export function UserMenu() {
  const { profile, signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (!profile) return null

  const items = [
    { to: `/cooks/${profile.username}`, label: 'Your profile', icon: User },
    { to: '/my-recipes', label: 'Your recipes', icon: BookOpen },
    { to: '/saved', label: 'Cookbook', icon: Bookmark },
    { to: '/settings', label: 'Settings', icon: Settings },
  ]

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((v) => !v)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="flex items-center rounded-full p-0.5 transition hover:ring-4 hover:ring-sage-100"
        aria-label="Open account menu"
      >
        <Avatar src={profile.avatar_url} name={profile.display_name} size="sm" className="ring-0" />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-40 w-60 origin-top-right rounded-2xl border border-cream-200 bg-white p-2 shadow-lift animate-scale-in">
          <div className="border-b border-cream-200 px-3 pb-3 pt-2">
            <p className="truncate font-semibold text-charcoal">{profile.display_name}</p>
            <p className="truncate text-sm text-stone-warm">@{profile.username}</p>
          </div>
          <div className="py-1">
            {items.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                role="menuitem"
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-[15px] text-charcoal-soft transition hover:bg-cream-100 hover:text-charcoal"
              >
                <Icon className="h-4 w-4" aria-hidden /> {label}
              </Link>
            ))}
          </div>
          <button
            role="menuitem"
            onClick={async () => {
              setOpen(false)
              await signOut()
              toast('Signed out. See you soon.')
              navigate('/')
            }}
            className="flex w-full items-center gap-3 rounded-xl border-t border-cream-200 px-3 py-2.5 text-[15px] text-charcoal-soft transition hover:bg-cream-100 hover:text-charcoal"
          >
            <LogOut className="h-4 w-4" aria-hidden /> Sign out
          </button>
        </div>
      )}
    </div>
  )
}
