import Link from "next/link"

import { Logo } from "@/components/logo"

export type AuthMode =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password"

interface AuthShellProps {
  mode: AuthMode
  children: React.ReactNode
}

export function AuthShell({ mode, children }: AuthShellProps) {
  return (
    <main className="auth-page relative flex min-h-svh flex-col">
      <div className="flex flex-1 flex-col items-center justify-center px-5 py-4 pb-[calc(88px+env(safe-area-inset-bottom,0px))] md:py-10 md:pb-10">
        <div className="w-full max-w-[400px]">
          <div className="mb-4 flex justify-center">
            <Link
              href="/"
              className="flex items-center gap-2 text-orange-500"
              aria-label="tadan home"
            >
              <Logo className="h-6 w-6" />
              <span className="text-[21px] font-semibold tracking-tight">
                tadan
              </span>
            </Link>
          </div>

          <div
            key={mode}
            className="auth-content-in rounded-[24px] border border-gray-900/5 bg-white p-4 shadow-[0_32px_80px_-48px_rgba(15,23,42,0.45)] sm:p-7"
          >
            {children}
          </div>
        </div>
      </div>
    </main>
  )
}
