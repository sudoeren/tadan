import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { NavBar } from "@/components/nav-bar"
import { Footer } from "@/components/footer"

export function NotFoundPage() {
  return (
    <div className="relative min-h-svh bg-white flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 pb-10 pt-2 sm:py-12">
        <div className="w-full max-w-lg text-center">
          <div className="relative mx-auto w-full max-w-xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/lost-animation.gif" alt="" width={800} height={600} className="block h-auto w-full" />
            <p aria-hidden="true" className="absolute inset-x-0 top-2 text-6xl sm:text-7xl font-semibold tracking-tight text-gray-900">404</p>
          </div>
          <h1 className="text-3xl sm:text-4xl tracking-tight text-gray-900">Looks like you’re lost</h1>
          <p className="mt-4 text-base leading-relaxed text-gray-500">The page you are looking for is not available.</p>
          <Link href="/" className="mt-7 inline-flex min-h-12 items-center justify-center gap-3 rounded-full bg-orange-500 px-6 py-3 text-sm font-medium text-white hover:bg-orange-600">
            Back to home <ArrowRight size={18} />
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  )
}
