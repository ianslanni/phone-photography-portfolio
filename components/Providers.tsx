'use client'

import { LayoutGroup } from 'framer-motion'
import { ThemeProvider } from 'next-themes'

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="dark"
      enableSystem
      disableTransitionOnChange
    >
      <LayoutGroup>{children}</LayoutGroup>
    </ThemeProvider>
  )
}
