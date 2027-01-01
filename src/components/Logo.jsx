import { Link } from 'react-router-dom'

export default function Logo({ className = '' }) {
  return (
    <Link to="/" className={`group inline-flex items-center gap-2.5 ${className}`} aria-label="VMarks home">
      <span className="relative grid h-9 w-9 place-items-center rounded-xl bg-[#EB3E1B] shadow-sm shadow-[#EB3E1B]/25 transition-transform duration-300 group-hover:rotate-6">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2">
          <rect x="3.5" y="5" width="17" height="14" rx="2" strokeDasharray="3 2.2" />
          <path d="M10 9.5l5 2.5-5 2.5z" fill="#FAEBAA" stroke="none" />
        </svg>
      </span>
      <span className="text-lg font-bold tracking-tight text-black">
        V<span className="text-[#EB3E1B]">Marks</span>
      </span>
    </Link>
  )
}
