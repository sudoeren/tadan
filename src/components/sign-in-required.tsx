import Link from "next/link"
import { ArrowRight } from "lucide-react"
import { NavBar } from "@/components/nav-bar"
import { Footer } from "@/components/footer"

interface SignInRequiredProps { message?: string }

export function SignInRequired({
  message = "Create a free account to keep scanning ads and landing pages. No credit card required.",
}: SignInRequiredProps) {
  return (
    <div className="relative min-h-svh bg-white flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 pb-10 pt-2 sm:py-12">
        <div className="w-full max-w-lg text-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/lost-animation.gif" alt="" width={800} height={600} className="mx-auto block h-auto w-full max-w-xl" />
          <h1 className="text-3xl tracking-tight text-gray-900">Sign in required</h1>
          <p className="mt-3 text-base text-gray-500 leading-relaxed">{message}</p>
          <div className="mx-auto mt-7 flex max-w-sm flex-col sm:flex-row justify-center gap-3">
            <Link href="/signup" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-orange-500 px-5 py-3 text-sm font-medium text-white hover:bg-orange-600">
              Create free account <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="inline-flex min-h-12 items-center justify-center rounded-full border border-gray-300 bg-white px-5 py-3 text-sm font-medium text-gray-700 hover:bg-gray-100">
              Sign in
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
