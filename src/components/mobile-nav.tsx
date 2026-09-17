"use client"

import { useEffect, useRef, useState, useSyncExternalStore } from "react"
import { createPortal } from "react-dom"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, ScanLine, History, Menu, X, ArrowUpRight, Workflow } from "lucide-react"
import { useSession, signOut } from "@/lib/auth-client"
import { hasAuthed } from "@/lib/auth-state"
import styles from "./mobile-nav.module.css"

const subscribe = () => () => {}
const destinations = [
  { href: "/", label: "Home", icon: Home },
  { href: "/analyzer", label: "Analyzer", icon: ScanLine },
  { href: "/history", label: "History", icon: History },
]

export function MobileNav() {
  const { data: session, isPending } = useSession()
  const isAdmin = !!session?.user.isAdmin
  const hasAuthedBefore = useSyncExternalStore(subscribe, hasAuthed, () => false)
  const ctaHref = hasAuthedBefore ? "/login" : "/signup"
  const pathname = usePathname()
  const mounted = useSyncExternalStore(subscribe, () => true, () => false)
  const [openPath, setOpenPath] = useState<string | null>(null)
  const open = openPath === pathname
  const setOpen = (value: boolean) => setOpenPath(value ? pathname : null)
  const toggle = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  const [keyboardOpen, setKeyboardOpen] = useState(false)
  const active = destinations.findIndex(({ href }) => href === pathname)

  useEffect(() => {
    const viewport = window.visualViewport
    const update = () => {
      const editing = document.activeElement?.matches("input, textarea, [contenteditable=true]")
      setKeyboardOpen(!!editing && !!viewport && window.innerHeight - viewport.height > 120)
    }
    viewport?.addEventListener("resize", update)
    document.addEventListener("focusin", update)
    document.addEventListener("focusout", update)
    return () => {
      viewport?.removeEventListener("resize", update)
      document.removeEventListener("focusin", update)
      document.removeEventListener("focusout", update)
    }
  }, [])

  useEffect(() => {
    if (!open) return
    const toggleButton = toggle.current
    const media = window.matchMedia("(min-width: 768px)")
    const content = document.getElementById("site-content")
    const previousInert = content?.inert ?? false
    const previousOverflow = document.documentElement.style.overflow
    if (content) content.inert = true
    document.documentElement.style.overflow = "hidden"
    const close = () => setOpenPath(null)
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault()
        close()
      }
      if (event.key === "Tab") {
        const items = Array.from(root.current?.querySelectorAll<HTMLElement>("a[href], button:not([tabindex='-1'])") ?? []).filter(item => item.getClientRects().length > 0)
        const first = items[0], last = items[items.length - 1]
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault()
          last?.focus()
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault()
          first?.focus()
        }
      }
    }
    panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true })
    window.addEventListener("popstate", close)
    window.addEventListener("hashchange", close)
    document.addEventListener("keydown", onKey)
    media.addEventListener("change", close)
    return () => {
      if (content) content.inert = previousInert
      document.documentElement.style.overflow = previousOverflow
      window.removeEventListener("popstate", close)
      window.removeEventListener("hashchange", close)
      document.removeEventListener("keydown", onKey)
      media.removeEventListener("change", close)
      if (!media.matches) toggleButton?.focus({ preventScroll: true })
    }
  }, [open])

  const accountItems = isPending ? 1 : session ? 1 : 2
  const panelItemCount = 3 + (isAdmin ? 1 : 0) + accountItems
  const frameHeight = panelItemCount * 44 + (panelItemCount - 1) * 6 + 84

  if (!mounted) return null
  return createPortal(
    <div ref={root} className={styles.mobile} data-keyboard={keyboardOpen} role={open ? "dialog" : undefined} aria-modal={open ? true : undefined} aria-label={open ? "Navigation menu" : undefined}>
      {open && <button className={styles.scrim} aria-label="Close menu" tabIndex={-1} onClick={() => setOpen(false)} />}
      <div
        className={styles.frame}
        data-open={open}
        data-admin={isAdmin}
        style={
          open
            ? {
                height: `min(${frameHeight}px, calc(100dvh - 28px - env(safe-area-inset-bottom, 0px)))`,
              }
            : undefined
        }
      />
      <div ref={panel} id="mobile-menu" className={styles.panel} inert={!open} data-open={open}>
        <Link href="/#how-it-works" onClick={() => setOpen(false)}>How it works <Workflow size={16} /></Link>
        {destinations.filter(({ href }) => href !== "/").map(({ href, label, icon: Icon }) => (
          <Link key={href} href={href} onClick={() => setOpen(false)}>
            {label} <Icon size={16} aria-hidden="true" />
          </Link>
        ))}
        {isAdmin && <Link href="/admin" onClick={() => setOpen(false)}>Admin panel <ArrowUpRight size={16} /></Link>}
        {isPending ? <span className={styles.pending}>Loading account…</span> : session ? (
          <button onClick={() => { void signOut(); setOpen(false) }}>Sign out <ArrowUpRight size={16} /></button>
        ) : (
          <>
            <Link className={styles.signin} href="/login" onClick={() => setOpen(false)}>Sign in <ArrowUpRight size={16} /></Link>
            <Link className={styles.cta} href={ctaHref} onClick={() => setOpen(false)}>Get started <ArrowUpRight size={16} /></Link>
          </>
        )}
      </div>
      <nav className={styles.dock} aria-label="Mobile navigation" data-open={open}>
        <div className={styles.tabs}>
          <span className={styles.pill} aria-hidden="true" style={{ transform: `translateX(${Math.max(active, 0) * 100}%)`, opacity: active < 0 ? 0 : 1 }} />
          {destinations.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} aria-current={pathname === href ? "page" : undefined} onClick={() => setOpen(false)}>
              <Icon size={20} strokeWidth={1.6} aria-hidden="true" /><span>{label}</span>
            </Link>
          ))}
        </div>
      </nav>
      <button ref={toggle} className={styles.toggle} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-menu" onClick={() => setOpen(!open)}>
        {open ? <X size={22} /> : <Menu size={22} />}
      </button>
    </div>, document.body
  )
}
