import type { Metadata, Viewport } from "next"
import { Geist_Mono } from "next/font/google"
import { MobileNav } from "@/components/mobile-nav"
import { BackgroundLayer } from "@/components/background-layer"
import "./globals.css"

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
}

export const metadata: Metadata = {
  title: "tadan - Ad Compliance AI",
  description:
    "Scan ad copy and landing pages against Meta, Google, TikTok, and Taboola policies. Get instant risk scores, violations, and safe alternatives that preserve your marketing hook.",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html
      lang="en"
      className={`${geistMono.variable} h-full antialiased`}
    >
      <head>
        <link
          rel="stylesheet"
          href="https://db.onlinewebfonts.com/c/bb5de19d87c09a95216dc6ccd96e37c6?family=Nimbus+Sans+TW01"
        />
      </head>
      <body className="min-h-screen flex flex-col text-foreground relative isolate">
        <BackgroundLayer />
        <div id="site-content" className="relative min-w-0 flex-1">{children}</div>
        <MobileNav />
      </body>
    </html>
  )
}
