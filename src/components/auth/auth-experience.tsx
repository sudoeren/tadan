"use client"

import { useEffect, useMemo, useRef, useState } from "react"
import Link from "next/link"
import { usePathname, useRouter, useSearchParams } from "next/navigation"
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  Shield,
  Wand2,
  X,
} from "lucide-react"

import { authClient } from "@/lib/auth-client"
import { markHasAuthed } from "@/lib/auth-state"
import { AuthShell, type AuthMode } from "@/components/auth/auth-shell"

const inputClass =
  "w-full min-h-[44px] rounded-xl border border-gray-200 bg-white px-3.5 text-[14px] text-gray-900 placeholder:text-gray-400 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"

function safeNext(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/analyzer"
  return raw
}

type Strength = {
  score: number
  label: string
  barColor: string
  textColor: string
  requirements: { label: string; met: boolean }[]
}

function evaluatePassword(pwd: string): Strength {
  const requirements = [
    { label: "8+ characters", met: pwd.length >= 8 },
    { label: "Uppercase letter", met: /[A-Z]/.test(pwd) },
    { label: "Lowercase letter", met: /[a-z]/.test(pwd) },
    { label: "Number", met: /[0-9]/.test(pwd) },
    { label: "Special character", met: /[^A-Za-z0-9]/.test(pwd) },
  ]
  const score = requirements.filter((r) => r.met).length
  const scale = [
    { label: "", barColor: "bg-gray-200", textColor: "text-gray-400" },
    { label: "Very weak", barColor: "bg-red-500", textColor: "text-red-600" },
    { label: "Weak", barColor: "bg-orange-500", textColor: "text-orange-600" },
    { label: "Good", barColor: "bg-amber-500", textColor: "text-amber-600" },
    { label: "Strong", barColor: "bg-emerald-500", textColor: "text-emerald-600" },
    {
      label: "Very strong",
      barColor: "bg-emerald-600",
      textColor: "text-emerald-700",
    },
  ]
  return { score, requirements, ...scale[score] }
}

function generateStrongPassword(): string {
  const upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ"
  const lower = "abcdefghijklmnopqrstuvwxyz"
  const numbers = "0123456789"
  const special = "!@#$%^&*"
  const all = upper + lower + numbers + special
  const chars: string[] = [
    upper[Math.floor(Math.random() * upper.length)],
    lower[Math.floor(Math.random() * lower.length)],
    numbers[Math.floor(Math.random() * numbers.length)],
    special[Math.floor(Math.random() * special.length)],
  ]
  for (let i = 0; i < 12; i++) {
    chars.push(all[Math.floor(Math.random() * all.length)])
  }
  return chars.sort(() => Math.random() - 0.5).join("")
}

function PasswordInput({
  id,
  value,
  onChange,
  placeholder,
  autoComplete,
  show,
  onToggle,
  onGenerate,
  invalid,
}: {
  id: string
  value: string
  onChange: (value: string) => void
  placeholder: string
  autoComplete: string
  show: boolean
  onToggle: () => void
  onGenerate?: () => void
  invalid?: boolean
}) {
  return (
    <span className="relative block">
      <input
        id={id}
        type={show ? "text" : "password"}
        autoComplete={autoComplete}
        placeholder={placeholder}
        minLength={8}
        maxLength={128}
        className={`${inputClass} ${onGenerate ? "pr-[84px]" : "pr-12"} ${
          invalid ? "border-red-300 focus:border-red-500 focus:ring-red-500/15" : ""
        }`}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        required
      />
      {onGenerate && (
        <button
          type="button"
          onClick={onGenerate}
          aria-label="Generate a strong password"
          title="Generate a strong password"
          className="absolute right-[42px] top-1/2 grid h-[38px] w-[38px] -translate-y-1/2 place-items-center rounded-lg text-orange-500 transition-colors hover:bg-orange-50"
        >
          <Wand2 className="h-4 w-4" />
        </button>
      )}
      <button
        type="button"
        onClick={onToggle}
        aria-label={show ? "Hide password" : "Show password"}
        aria-pressed={show}
        className="absolute right-1 top-1/2 grid h-[38px] w-[38px] -translate-y-1/2 place-items-center rounded-lg text-gray-400 transition-colors hover:text-gray-700"
      >
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </span>
  )
}

function StrengthMeter({ strength }: { strength: Strength }) {
  if (strength.score === 0) return null
  return (
    <div className="mt-2.5">
      <div className="flex items-center gap-3">
        <div className="flex flex-1 gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <div
              key={i}
              className={`h-1 flex-1 rounded-full transition-colors duration-500 ${
                i < strength.score ? strength.barColor : "bg-gray-200"
              }`}
            />
          ))}
        </div>
        <span
          className={`min-w-[74px] text-right text-[11px] font-bold uppercase tracking-wider ${strength.textColor}`}
        >
          {strength.label}
        </span>
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-3 gap-y-1.5">
        {strength.requirements.map((r) => (
          <li
            key={r.label}
            className={`flex items-center gap-1 text-[10.5px] leading-tight transition-colors duration-300 ${
              r.met ? "text-emerald-600" : "text-gray-400"
            }`}
          >
            {r.met ? (
              <Check className="h-3 w-3 shrink-0 text-emerald-500" strokeWidth={3} />
            ) : (
              <X className="h-3 w-3 shrink-0 text-gray-300" />
            )}
            {r.label}
          </li>
        ))}
      </ul>
    </div>
  )
}

function ErrorNote({ children }: { children: React.ReactNode }) {
  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-lg bg-red-50 px-3.5 py-3 text-[13px] text-red-600"
    >
      <AlertTriangle className="h-4 w-4 shrink-0" />
      {children}
    </p>
  )
}

function LegalNote() {
  return (
    <p className="pt-3 text-center text-[11px] leading-relaxed text-gray-500">
      <Shield className="mr-1 inline h-3 w-3 -translate-y-px text-orange-500" />
      Protected by Better Auth ·{" "}
      <Link
        href="/terms"
        className="font-medium text-gray-700 underline underline-offset-2 transition-colors hover:text-orange-600"
      >
        Terms
      </Link>{" "}
      ·{" "}
      <Link
        href="/privacy"
        className="font-medium text-gray-700 underline underline-offset-2 transition-colors hover:text-orange-600"
      >
        Privacy
      </Link>
    </p>
  )
}

function SubmitButton({
  loading,
  label,
  loadingLabel,
}: {
  loading: boolean
  label: string
  loadingLabel: string
}) {
  return (
    <button
      type="submit"
      disabled={loading}
      className="mt-0.5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
    >
      {loading ? loadingLabel : label}
      <ArrowRight className="h-4 w-4" />
    </button>
  )
}

export function AuthExperience() {
  const pathname = usePathname()
  const mode: AuthMode =
    pathname === "/signup"
      ? "register"
      : pathname === "/forgot-password"
        ? "forgot-password"
        : pathname === "/reset-password"
          ? "reset-password"
          : "login"

  return (
    <AuthShell mode={mode}>
      <AuthForm key={mode} mode={mode} />
    </AuthShell>
  )
}

function AuthForm({ mode }: { mode: AuthMode }) {
  const router = useRouter()
  const searchParams = useSearchParams()
  const next = safeNext(searchParams.get("next"))
  const token = searchParams.get("token") ?? ""

  const [step, setStep] = useState<"form" | "code">("form")
  const [name, setName] = useState("")
  const [email, setEmail] = useState("")
  const [password, setPassword] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")
  const [showPassword, setShowPassword] = useState(false)
  const [code, setCode] = useState("")
  const [error, setError] = useState("")
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [done, setDone] = useState(false)
  const [resendCooldown, setResendCooldown] = useState(0)
  const codeRefs = useRef<(HTMLInputElement | null)[]>(Array(6).fill(null))

  const strength = useMemo(() => evaluatePassword(password), [password])
  const passwordsMatch =
    confirmPassword.length > 0 && password === confirmPassword
  const passwordsMismatch =
    confirmPassword.length > 0 && password !== confirmPassword

  useEffect(() => {
    if (resendCooldown <= 0) return
    const t = setTimeout(() => setResendCooldown((c) => c - 1), 1000)
    return () => clearTimeout(t)
  }, [resendCooldown])

  useEffect(() => {
    if (step === "code") codeRefs.current[0]?.focus()
  }, [step])

  useEffect(() => {
    if (step === "code" && code.length === 6) void verifyCode()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, step])

  function handleGenerate() {
    const generated = generateStrongPassword()
    setPassword(generated)
    setConfirmPassword(generated)
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    setLoading(true)
    const { error } = await authClient.signIn.email({ email, password })
    if (error) {
      setError(error.message || "Invalid email or password")
      setLoading(false)
      return
    }
    markHasAuthed()
    router.push(next)
    router.refresh()
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    setLoading(true)
    const { error } = await authClient.signUp.email({ email, password, name })
    setLoading(false)
    if (error) {
      setError(error.message || "Failed to create account")
      return
    }
    setStep("code")
    setResendCooldown(30)
  }

  async function verifyCode() {
    if (code.length !== 6) return
    setError("")
    setLoading(true)
    const { error: verifyError } = await authClient.emailOtp.verifyEmail({
      email,
      otp: code,
    })
    if (verifyError) {
      setError(verifyError.message || "Invalid or expired code")
      setCode("")
      setLoading(false)
      codeRefs.current[0]?.focus()
      return
    }
    const { error: signInError } = await authClient.signIn.email({
      email,
      password,
    })
    setLoading(false)
    if (signInError) {
      setError(
        signInError.message ||
          "Account created but sign-in failed. Please log in manually."
      )
      return
    }
    markHasAuthed()
    router.push(next)
    router.refresh()
  }

  async function handleResend() {
    if (resendCooldown > 0) return
    setError("")
    setLoading(true)
    const { error } = await authClient.emailOtp.sendVerificationOtp({
      email,
      type: "email-verification",
    })
    setLoading(false)
    if (error) {
      setError(error.message || "Failed to resend code")
      return
    }
    setResendCooldown(30)
  }

  async function handleForgot(e: React.FormEvent) {
    e.preventDefault()
    if (!email) return
    setError("")
    setLoading(true)
    const { error } = await authClient.requestPasswordReset({
      email,
      redirectTo: `${window.location.origin}/reset-password`,
    })
    setLoading(false)
    if (error) {
      setError(error.message || "Failed to send reset email")
      return
    }
    setSubmitted(true)
  }

  async function handleReset(e: React.FormEvent) {
    e.preventDefault()
    setError("")
    if (password.length < 8) {
      setError("Password must be at least 8 characters")
      return
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match")
      return
    }
    setLoading(true)
    const { error } = await authClient.resetPassword({
      newPassword: password,
      token,
    })
    setLoading(false)
    if (error) {
      setError(error.message || "Failed to reset password. The link may have expired.")
      return
    }
    setDone(true)
  }

  const switchToRegister = (
    <p className="mt-5 text-center text-[13px] text-gray-500">
      Don&apos;t have an account?{" "}
      <Link
        href={`/signup?next=${encodeURIComponent(next)}`}
        className="font-medium text-orange-600 underline underline-offset-2 transition-colors hover:text-orange-700"
      >
        Register
      </Link>
    </p>
  )

  const switchToLogin = (
    <p className="mt-5 text-center text-[13px] text-gray-500">
      Already have an account?{" "}
      <Link
        href={`/login?next=${encodeURIComponent(next)}`}
        className="font-medium text-orange-600 underline underline-offset-2 transition-colors hover:text-orange-700"
      >
        Sign in
      </Link>
    </p>
  )

  const backToLogin = (
    <p className="mt-5 text-center text-[13px] text-gray-500">
      <Link
        href="/login"
        className="inline-flex items-center gap-1.5 font-medium text-orange-600 underline underline-offset-2 transition-colors hover:text-orange-700"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to sign in
      </Link>
    </p>
  )

  /* ---------- Register: email verification step ---------- */
  if (mode === "register" && step === "code") {
    return (
      <>
        <div className="text-center">
          <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-gray-200 text-orange-500">
            <Check className="h-6 w-6" strokeWidth={2.5} />
          </span>
          <h1 className="text-[23px] font-normal leading-tight tracking-[-0.85px] text-gray-900">
            Check your email
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-gray-500">
            We sent a 6-digit code to{" "}
            <span className="font-medium text-gray-900">{email}</span>.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            void verifyCode()
          }}
          className="mt-7"
        >
          <fieldset className="border-0 p-0 m-0">
            <legend className="sr-only">6-digit verification code</legend>
            <div className="grid grid-cols-6 gap-1.5 sm:gap-2.5">
              {Array.from({ length: 6 }).map((_, i) => (
                <input
                  key={i}
                  ref={(el) => {
                    codeRefs.current[i] = el
                  }}
                  type="text"
                  inputMode="numeric"
                  autoComplete={i === 0 ? "one-time-code" : "off"}
                  aria-label={`Digit ${i + 1}`}
                  maxLength={1}
                  className="min-w-0 w-full h-12 sm:h-14 text-center text-xl font-semibold rounded-xl border border-gray-200 bg-white text-gray-900 outline-none transition focus:border-orange-500 focus:ring-4 focus:ring-orange-500/15"
                  value={code[i] ?? ""}
                  onChange={(e) => {
                    const digit = e.target.value.replace(/\D/g, "").slice(0, 1)
                    if (!digit && !e.target.value) return
                    const newCode = code.split("")
                    newCode[i] = digit || ""
                    setCode(newCode.join(""))
                    if (digit && i < 5) codeRefs.current[i + 1]?.focus()
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Backspace") {
                      if (code[i]) {
                        const newCode = code.split("")
                        newCode[i] = ""
                        setCode(newCode.join(""))
                      } else if (i > 0) {
                        codeRefs.current[i - 1]?.focus()
                      }
                    }
                  }}
                  onPaste={(e) => {
                    const pasted = e.clipboardData
                      .getData("text")
                      .replace(/\D/g, "")
                      .slice(0, 6)
                    if (pasted) {
                      setCode(pasted)
                      codeRefs.current[Math.min(pasted.length, 5)]?.focus()
                      e.preventDefault()
                    }
                  }}
                  required
                />
              ))}
            </div>
          </fieldset>

          {error && (
            <div className="mt-4">
              <ErrorNote>{error}</ErrorNote>
            </div>
          )}

          <button
            type="submit"
            disabled={loading || code.length !== 6}
            className="mt-5 inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying…" : "Verify and continue"}
            <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="mt-5 text-center text-[13px] text-gray-500">
          Didn&apos;t get the code?{" "}
          <button
            type="button"
            onClick={handleResend}
            disabled={resendCooldown > 0 || loading}
            className="font-medium text-orange-600 transition-colors hover:text-orange-700 disabled:cursor-not-allowed disabled:text-gray-400"
          >
            {resendCooldown > 0 ? `Resend in ${resendCooldown}s` : "Resend code"}
          </button>
        </p>

        <p className="mt-2 text-center">
          <button
            type="button"
            onClick={() => {
              setStep("form")
              setCode("")
              setError("")
            }}
            className="inline-flex items-center gap-1.5 text-[12px] text-gray-500 transition-colors hover:text-gray-900"
          >
            <ArrowLeft className="h-3 w-3" />
            Back to edit
          </button>
        </p>
      </>
    )
  }

  /* ---------- Forgot password: sent confirmation ---------- */
  if (mode === "forgot-password" && submitted) {
    return (
      <>
        <div className="text-center">
          <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-gray-200 text-emerald-500">
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
          <h1 className="text-[23px] font-normal leading-tight tracking-[-0.85px] text-gray-900">
            Check your inbox
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-gray-500">
            If an account exists for{" "}
            <span className="font-medium text-gray-900">{email}</span>, we sent
            a password reset link.
          </p>
        </div>
        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white px-4 text-sm font-semibold text-gray-800 transition-colors hover:border-orange-400 hover:text-orange-600"
          >
            Back to sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <LegalNote />
      </>
    )
  }

  /* ---------- Reset password: completed ---------- */
  if (mode === "reset-password" && done) {
    return (
      <>
        <div className="text-center">
          <span className="mx-auto mb-5 grid h-12 w-12 place-items-center rounded-full border border-gray-200 text-emerald-500">
            <Check className="h-6 w-6" strokeWidth={3} />
          </span>
          <h1 className="text-[23px] font-normal leading-tight tracking-[-0.85px] text-gray-900">
            Password updated
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-gray-500">
            Your password has been reset. Sign in with your new password.
          </p>
        </div>
        <div className="mt-8">
          <Link
            href="/login"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Sign in
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <LegalNote />
      </>
    )
  }

  /* ---------- Reset password: invalid token ---------- */
  if (mode === "reset-password" && !token) {
    return (
      <>
        <div className="text-center">
          <h1 className="text-[23px] font-normal leading-tight tracking-[-0.85px] text-gray-900">
            Invalid reset link
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-gray-500">
            This password reset link is missing a token or has expired. Request
            a new one and try again.
          </p>
        </div>
        <div className="mt-8">
          <Link
            href="/forgot-password"
            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-orange-500 px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-600"
          >
            Request a new link
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
        <LegalNote />
      </>
    )
  }

  /* ---------- Shared intro ---------- */
  const intro =
    mode === "login"
      ? {
          title: "Sign in to tadan",
          description: "Welcome back. Pick up where you left off.",
        }
      : mode === "register"
        ? {
            title: "Create your tadan account",
            description: "A few seconds to set up. Ship safe ads from day one.",
          }
        : mode === "forgot-password"
          ? {
              title: "Forgot your password?",
              description:
                "No worries. Enter your email and we'll send a reset link.",
            }
          : {
              title: "Set a new password",
              description:
                "At least 8 characters. Mix upper, lower, numbers and symbols.",
            }

  return (
    <>
      <div className="text-center">
        <h1 className="text-[23px] font-normal leading-tight tracking-[-0.85px] text-gray-900">
          {intro.title}
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-gray-500">
          {intro.description}
        </p>
      </div>

      <form
        onSubmit={
          mode === "login"
            ? handleLogin
            : mode === "register"
              ? handleRegister
              : mode === "forgot-password"
                ? handleForgot
                : handleReset
        }
        className="mt-5 grid gap-2"
      >
        {mode === "register" && (
          <label
            htmlFor="name"
            className="grid gap-1.5 text-[12px] font-medium text-gray-700"
          >
            Full name
            <input
              id="name"
              name="name"
              type="text"
              autoComplete="name"
              placeholder="Your name"
              maxLength={200}
              className={inputClass}
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </label>
        )}

        {mode !== "reset-password" && (
          <label
            htmlFor="email"
            className="grid gap-1.5 text-[12px] font-medium text-gray-700"
          >
            Email address
            <input
              id="email"
              name="email"
              type="email"
              autoComplete="email"
              autoCapitalize="none"
              spellCheck={false}
              placeholder="you@company.com"
              maxLength={254}
              className={inputClass}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </label>
        )}

        {mode !== "forgot-password" && (
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <label
                htmlFor="password"
                className="text-[12px] font-medium text-gray-700"
              >
                {mode === "reset-password" ? "New password" : "Password"}
              </label>
              {mode === "login" ? (
                <Link
                  href="/forgot-password"
                  className="text-[12px] font-normal text-gray-500 transition-colors hover:text-orange-600"
                >
                  Forgot password?
                </Link>
              ) : null}
            </div>
            <PasswordInput
              id="password"
              value={password}
              onChange={setPassword}
              placeholder={
                mode === "login"
                  ? "Enter your password"
                  : "At least 8 characters"
              }
              autoComplete={mode === "login" ? "current-password" : "new-password"}
              show={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              onGenerate={mode === "register" ? handleGenerate : undefined}
            />
            {mode === "register" && <StrengthMeter strength={strength} />}
          </div>
        )}

        {mode === "reset-password" && (
          <div className="grid gap-1.5">
            <label
              htmlFor="confirmPassword"
              className="text-[12px] font-medium text-gray-700"
            >
              Confirm new password
            </label>
            <PasswordInput
              id="confirmPassword"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter your new password"
              autoComplete="new-password"
              show={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              invalid={passwordsMismatch}
            />
            {passwordsMismatch && (
              <span className="text-[11px] text-red-600">
                Passwords do not match
              </span>
            )}
          </div>
        )}

        {mode === "register" && (
          <div className="grid gap-1.5">
            <label
              htmlFor="confirmPassword"
              className="text-[12px] font-medium text-gray-700"
            >
              Confirm password
            </label>
            <PasswordInput
              id="confirmPassword"
              value={confirmPassword}
              onChange={setConfirmPassword}
              placeholder="Re-enter your password"
              autoComplete="new-password"
              show={showPassword}
              onToggle={() => setShowPassword((v) => !v)}
              invalid={passwordsMismatch}
            />
            {passwordsMatch && (
              <span className="flex items-center gap-1 text-[11px] text-emerald-600">
                <Check className="h-3 w-3" strokeWidth={3} />
                Passwords match
              </span>
            )}
            {passwordsMismatch && (
              <span className="text-[11px] text-red-600">
                Passwords do not match
              </span>
            )}
          </div>
        )}

        {error && <ErrorNote>{error}</ErrorNote>}

        <SubmitButton
          loading={loading}
          label={
            mode === "login"
              ? "Sign in"
              : mode === "register"
                ? "Create account"
                : mode === "forgot-password"
                  ? "Send reset link"
                  : "Reset password"
          }
          loadingLabel={
            mode === "login"
              ? "Signing in…"
              : mode === "register"
                ? "Creating account…"
                : mode === "forgot-password"
                  ? "Sending link…"
                  : "Resetting…"
          }
        />
      </form>

      {mode === "login"
        ? switchToRegister
        : mode === "register"
          ? switchToLogin
          : backToLogin}

      <LegalNote />
    </>
  )
}
