import { Link } from 'react-router-dom'
import { ArrowLeft } from 'lucide-react'

export default function NotFound() {
  return (
    <section className="container-x grid min-h-[60vh] place-items-center text-center">
      <div>
        <p className="text-6xl font-extrabold text-[#EB3E1B]">404</p>
        <h1 className="mt-3 text-xl font-bold text-black">Page not found</h1>
        <Link to="/" className="btn-ghost mt-5">
          <ArrowLeft className="h-4 w-4" /> Back home
        </Link>
      </div>
    </section>
  )
}
