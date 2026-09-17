import Link from "next/link"
import { ArrowRight, ShieldCheck } from "lucide-react"
import { NavBar } from "@/components/nav-bar"
import { Footer } from "@/components/footer"

interface SignInRequiredProps { message?: string }

export function SignInRequired({
  message = "Create a free account to keep scanning ads and landing pages. No credit card required.",
}: SignInRequiredProps) {
  return (
    <div className="relative min-h-svh bg-white flex flex-col">
      <NavBar />
      <main className="flex-1 flex items-center justify-center px-4 py-10 sm:py-16">
        <div className="w-full max-w-md rounded-3xl border border-gray-200 bg-gray-50/60 p-6 text-center sm:p-10">
          <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-3xl bg-orange-50 text-orange-500 ring-1 ring-orange-200">
            <ShieldCheck size={36} strokeWidth={1.5} aria-hidden="true" />
          </div>
          <h1 className="text-3xl tracking-tight text-gray-900">Sign in required</h1>
          <p className="mt-3 text-base text-gray-500 leading-relaxed">{message}</p>
          <div className="mt-7 flex flex-col gap-3">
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
