import { useEffect, useState } from 'react'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { ArrowRight, Menu, Upload, X } from 'lucide-react'
import Logo from './Logo.jsx'
import { cn } from '../lib/utils.js'

const sectionLinks = [
  { to: '/#how-it-works', hash: '#how-it-works', label: 'How it works' },
  { to: '/#formats', hash: '#formats', label: 'Formats' },
  { to: '/#faq', hash: '#faq', label: 'FAQ' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { pathname, hash } = useLocation()

  useEffect(() => setOpen(false), [pathname, hash])
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-200',
        scrolled || open
          ? 'border-black/15 bg-[#FAEBAA]/95 shadow-xs backdrop-blur-md'
          : 'border-black/10 bg-[#FAEBAA]/85 backdrop-blur-md',
      )}
    >
      <nav className="container-x flex h-16 items-center justify-between gap-4">
        <Logo />

        {/* Center: Structured pill navigation */}
        <div className="hidden items-center gap-1 rounded-full border border-black/12 bg-white/75 p-1 md:flex">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                isActive && !hash
                  ? 'bg-black text-[#FAEBAA] shadow-xs'
                  : 'text-black/75 hover:text-black',
              )
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/studio"
            className={({ isActive }) =>
              cn(
                'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                isActive
                  ? 'bg-black text-[#FAEBAA] shadow-xs'
                  : 'text-black/75 hover:text-black',
              )
            }
          >
            Studio
          </NavLink>
          {sectionLinks.map((l) => {
            const active = pathname === '/' && hash === l.hash
            return (
              <Link
                key={l.to}
                to={l.to}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-xs font-semibold transition',
                  active
                    ? 'bg-black text-[#FAEBAA] shadow-xs'
                    : 'text-black/75 hover:text-black',
                )}
              >
                {l.label}
              </Link>
            )
          })}
        </div>

        {/* Right: Primary CTA */}
        <div className="hidden items-center md:flex">
          {pathname !== '/studio' ? (
            <Link to="/studio" className="btn-primary rounded-full px-4 py-2 text-xs">
              <Upload className="h-3.5 w-3.5" />
              Open Studio
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          ) : (
            <Link to="/" className="btn-ghost rounded-full px-4 py-2 text-xs">
              Back to Home
            </Link>
          )}
        </div>

        <button
          type="button"
          className="grid h-10 w-10 place-items-center rounded-xl border border-black/20 bg-white text-black hover:bg-white md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </nav>

      {open && (
        <div className="border-t border-black/10 bg-white md:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3.5 py-2.5 text-sm font-semibold',
                  isActive && !hash ? 'bg-black text-[#FAEBAA]' : 'text-black/80 hover:bg-[#FAEBAA]/40',
                )
              }
            >
              Home
            </NavLink>
            <NavLink
              to="/studio"
              className={({ isActive }) =>
                cn(
                  'rounded-xl px-3.5 py-2.5 text-sm font-semibold',
                  isActive ? 'bg-black text-[#FAEBAA]' : 'text-black/80 hover:bg-[#FAEBAA]/40',
                )
              }
            >
              Studio
            </NavLink>
            {sectionLinks.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                className="rounded-xl px-3.5 py-2.5 text-sm font-medium text-black/80 hover:bg-[#FAEBAA]/40"
              >
                {l.label}
              </Link>
            ))}
            {pathname !== '/studio' && (
              <div className="mt-2 border-t border-black/10 pt-3">
                <Link to="/studio" className="btn-primary w-full rounded-full px-4 py-2.5 text-xs">
                  <Upload className="h-3.5 w-3.5" /> Open Studio <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
