import Link from "next/link"
import { Logo } from "@/components/logo"

export function Footer() {
  return (
    <footer className="site-footer relative z-10 bg-white">
      <div className="px-4 sm:px-6 py-4 sm:py-5">
        <div className="footer-card mx-auto max-w-6xl rounded-2xl bg-gray-100 ring-1 ring-gray-200/70 shadow-[0_8px_30px_rgba(0,0,0,0.04)] px-5 sm:px-7 py-4">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-[12px] text-gray-500">
            <Link
              href="/"
              className="flex items-center gap-2 group"
              aria-label="tadan - Ad Compliance AI"
            >
              <Logo className="w-4 h-4 text-orange-500" />
              <span className="text-sm font-semibold tracking-tight text-orange-500">
                tadan
                <span className="ml-1.5 font-normal text-gray-400">
                  - Ad Compliance AI
                </span>
              </span>
            </Link>

            <div className="flex flex-col sm:flex-row items-center gap-1 sm:gap-5">
              <nav aria-label="Footer navigation" className="flex flex-wrap items-center justify-center gap-4 sm:gap-5">
                <Link
                  href="/about"
                  className="inline-flex min-h-11 sm:min-h-8 items-center hover:text-gray-900 transition-colors"
                >
                  About
                </Link>
                <Link
                  href="/privacy"
                  className="inline-flex min-h-11 sm:min-h-8 items-center hover:text-gray-900 transition-colors"
                >
                  Privacy
                </Link>
                <Link
                  href="/terms"
                  className="inline-flex min-h-11 sm:min-h-8 items-center hover:text-gray-900 transition-colors"
                >
                  Terms
                </Link>
              </nav>
              <p className="text-gray-400">
                © 2026 tadan ·{" "}
                <a
                  href="https://erencakar.com"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-gray-900 transition-colors"
                >
                  Eren Çakar
                </a>{" "}
                tarafından yapıldı
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
