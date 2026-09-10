import type { Metadata, Viewport } from 'next'
import { LearningProvider } from '@/components/learning-provider'
import { AppShell } from '@/components/app-shell'
import './globals.css'

export const metadata: Metadata = {
  title: { default: 'SchemaQuest — Learn databases by doing', template: '%s · SchemaQuest' },
  description: 'Understand database design through short lessons, practical challenges, and helpful feedback.',
  generator: 'SchemaQuest',
}

export const viewport: Viewport = {
  colorScheme: 'light',
  themeColor: '#f7f5ef',
  userScalable: true,
}

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className="bg-background">
      <body className="antialiased">
        <LearningProvider><AppShell>{children}</AppShell></LearningProvider>
      </body>
    </html>
  )
}
