import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { NavBar } from "@/components/nav-bar"
import { Footer } from "@/components/footer"

export function NotFoundPage() {
  return (
    <div className="relative min-h-svh bg-white flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-lg text-center">
          <p aria-hidden="true" className="font-mono text-[clamp(6rem,25vw,10rem)] leading-none tracking-[-0.08em] text-orange-500/20">404</p>
          <h1 className="mt-6 text-3xl sm:text-4xl tracking-tight text-gray-900">This page went off-script.</h1>
          <p className="mt-4 text-base leading-relaxed text-gray-500">The page you’re looking for has moved or doesn’t exist. Let’s get you back to your next scan.</p>
          <Link href="/" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-orange-500 px-6 py-3 text-sm font-medium text-white hover:bg-orange-600">
            Back to home <ArrowRight size={18} />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
