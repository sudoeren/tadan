import Link from "next/link"
import { ArrowUpRight } from "lucide-react"

import { cn } from "@/lib/utils"

interface SignInButtonProps {
  href?: string
  label?: string
  className?: string
  icon?: boolean
}

export function SignInButton({
  href = "/login",
  label = "Sign in",
  className,
  icon = true,
}: SignInButtonProps) {
  return (
    <Link
      href={href}
      className={cn(
        "group inline-flex shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-full bg-white/70 px-5 py-2.5 text-sm font-medium text-gray-700 ring-1 ring-gray-900/10 backdrop-blur-md transition-all duration-300 hover:bg-white hover:text-orange-600 hover:ring-orange-500/40 hover:shadow-[0_10px_30px_-12px_rgba(249,115,22,0.5)] active:scale-[0.98]",
        className
      )}
    >
      {label}
      {icon && (
        <ArrowUpRight className="h-3.5 w-3.5 text-orange-500 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
      )}
    </Link>
  )
}
