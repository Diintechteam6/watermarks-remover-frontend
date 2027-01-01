import { Link } from 'react-router-dom'
import { ShieldCheck } from 'lucide-react'
import Logo from './Logo.jsx'

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/studio', label: 'Studio' },
  { to: '/#how-it-works', label: 'How it works' },
  { to: '/#before-after', label: 'Before & After' },
  { to: '/#faq', label: 'FAQ' },
]

const supportedFormats = ['MP4', 'MOV', 'M4V', 'WEBM', 'MKV', 'AVI']

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-black/12 bg-white">
      <div className="container-x grid gap-8 py-10 md:grid-cols-[1.5fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-xs leading-relaxed text-black/70">
            Fast, private video watermark removal and AI metadata cleaning.
          </p>
          <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-black/70">
            <ShieldCheck className="h-3.5 w-3.5 text-[#EB3E1B]" />
            Only process content you own.
          </p>
        </div>

        <div>
          <h3 className="label">Navigation</h3>
          <ul className="mt-3 space-y-2">
            {navLinks.map((l) => (
              <li key={l.label}>
                <Link to={l.to} className="text-xs font-medium text-black/75 hover:text-[#EB3E1B]">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="label">Supported Formats</h3>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {supportedFormats.map((fmt) => (
              <span
                key={fmt}
                className="rounded-md border border-black/15 bg-[#FAEBAA]/45 px-2 py-0.5 font-mono text-[11px] font-semibold text-black"
              >
                {fmt}
              </span>
            ))}
          </div>
          <p className="mt-2.5 text-[11px] text-black/65">Output: H.264 / AAC MP4</p>
        </div>
      </div>

      <div className="border-t border-black/10">
        <div className="container-x flex flex-col items-center justify-between gap-2 py-4 text-xs text-black/65 sm:flex-row">
          <p>© {new Date().getFullYear()} VMarks. All rights reserved.</p>
          <p>Private local video processing</p>
        </div>
      </div>
    </footer>
  )
}
