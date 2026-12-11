import type { Metadata } from "next"
import type { ReactNode } from "react"
import { Inter } from "next/font/google"
import { ThemeProvider } from "next-themes"
import { ClerkProvider } from "@clerk/nextjs"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { DataSync } from "@/components/data-sync"
import { brand } from "@/lib/brand"
import { getAccount } from "@/lib/roles"
import "./globals.css"

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" })

export const metadata: Metadata = {
  title: { default: `${brand.name} — ${brand.tagline}`, template: `%s — ${brand.name}` },
  description:
    "Get your pitch ready for an accelerator or funding programme in Spain: build it, practise it and train with a professional pitch coach.",
}

export default async function RootLayout({ children }: { children: ReactNode }) {
  const account = await getAccount()
  return (
    <ClerkProvider appearance={{ variables: { colorPrimary: "#1a73e8" } }}>
    <html lang="en" className={inter.variable} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col font-sans">
        <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false} disableTransitionOnChange>
          <DataSync />
          <SiteHeader isAdmin={!!account?.isAdmin} signedIn={!!account} role={account?.approved ? account.role : null} />
          <main className="flex-1">{children}</main>
          <SiteFooter />
        </ThemeProvider>
      </body>
    </html>
    </ClerkProvider>
  )
}
