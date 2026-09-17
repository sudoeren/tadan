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
  { eyebrow: string; title: string; points: string[] }
> = {
  login: {
    eyebrow: "Welcome back",
    title: "Ship compliant ads. Not banned accounts.",
    points: [
      "Risk score across Meta, Google, TikTok and Taboola",
      "Every violation explained with its policy source",
      "Safe rewrites that keep your hook intact",
    ],
  },
  register: {
    eyebrow: "Start free",
    title: "Your first safe ad is one scan away.",
    points: [
      "Policy checks in seconds, no credit card needed",
      "Catch rejections before you spend on media",
      "Save your scan history and revisit it anytime",
    ],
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
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-slate-950/20" />

            <div className="absolute inset-0 flex flex-col justify-end p-8 text-white lg:p-11">
              <div key={mode} className="auth-content-in auth-art-copy">
                <div className="flex items-center gap-2 text-orange-400">
                  <Logo className="h-5 w-5" />
                  <span className="text-xs font-semibold uppercase tracking-[0.18em]">
                    {art.eyebrow}
                  </span>
                </div>
                <h2 className="mt-4 max-w-sm text-[26px] font-medium leading-[1.15] tracking-tight lg:text-[30px]">
                  {art.title}
                </h2>
                <ul className="mt-6 grid gap-2.5">
                  {art.points.map((point) => (
                    <li
                      key={point}
                      className="flex items-start gap-2.5 text-[13px] leading-snug text-white/85"
                    >
                      <span className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-orange-400" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  )
}
