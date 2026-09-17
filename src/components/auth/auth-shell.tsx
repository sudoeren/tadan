import Link from "next/link"

import { BG_URL } from "@/components/background-layer"
import { Logo } from "@/components/logo"

export type AuthMode =
  | "login"
  | "register"
  | "forgot-password"
  | "reset-password"

const ART_COPY: Record<
  "login" | "register",
  { eyebrow: string; title: string; sub: string }
> = {
  login: {
    eyebrow: "Welcome back",
    title: "Your scans are right where you left them.",
    sub: "Risk scores, violations and safe rewrites — all saved to your account.",
  },
  register: {
    eyebrow: "Start free",
    title: "Catch a rejection before it costs you.",
    sub: "No credit card. Scan ad copy and landing pages in seconds.",
  },
}

interface AuthShellProps {
  mode: AuthMode
  children: React.ReactNode
}

export function AuthShell({ mode, children }: AuthShellProps) {
  const isRegister = mode === "register"
  const art = ART_COPY[isRegister ? "register" : "login"]

  return (
    <main
      className={`auth-page relative min-h-svh bg-[#fafafa]${
        isRegister ? " auth-register" : ""
      }`}
    >
      <div className="grid min-h-svh md:grid-cols-2">
        <section className="auth-form-panel relative flex min-h-svh flex-col px-5 pb-[calc(86px+env(safe-area-inset-bottom,0px))] pt-5 sm:px-10 md:px-[clamp(24px,5vw,88px)] md:py-8 md:pb-8">
          <header className="flex items-center justify-between gap-6">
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
          </header>

          <div className="m-auto w-full max-w-[390px] py-4">{children}</div>
        </section>

        <div
          className="auth-art relative hidden min-h-svh md:block"
          aria-hidden="true"
        >
          <div className="absolute inset-5 overflow-hidden rounded-2xl bg-slate-900">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={BG_URL}
              alt=""
              className="auth-photo absolute inset-0 h-full w-full object-cover object-[58%_center]"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/55 to-slate-950/25" />

            <div className="absolute inset-0 flex flex-col justify-end p-8 lg:p-11">
              <div key={mode} className="auth-content-in auth-art-copy">
                <div className="flex items-center gap-2 text-orange-400">
                  <Logo className="h-5 w-5" />
                  <span className="text-[11px] font-semibold uppercase tracking-[0.22em]">
                    {art.eyebrow}
                  </span>
                </div>

                <h2 className="mt-4 max-w-sm text-[27px] font-medium leading-[1.15] tracking-tight text-white lg:text-[32px]">
                  {art.title}
                </h2>
                <p className="mt-3 max-w-sm text-[13px] leading-relaxed text-white/70">
                  {art.sub}
                </p>

                <div className="mt-7 max-w-sm rounded-2xl border border-white/15 bg-white/10 p-4 backdrop-blur-md">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-[0.14em] text-white/60">
                      Risk score
                    </span>
                    <span className="text-[15px] font-semibold text-white">
                      18
                      <span className="text-[11px] font-normal text-white/50">
                        /100
                      </span>
                    </span>
                  </div>
                  <div className="mt-2.5 h-1.5 overflow-hidden rounded-full bg-white/15">
                    <div className="h-full w-[18%] rounded-full bg-emerald-400" />
                  </div>
                  <div className="mt-4 flex flex-wrap gap-2">
                    <span className="rounded-full bg-red-500/20 px-2.5 py-1 text-[11px] font-medium text-red-100 ring-1 ring-red-400/30">
                      2 violations
                    </span>
                    <span className="rounded-full bg-emerald-500/20 px-2.5 py-1 text-[11px] font-medium text-emerald-100 ring-1 ring-emerald-400/30">
                      3 safe rewrites
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
