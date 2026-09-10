import type { Metadata } from 'next'
import type { ReactNode } from 'react'

export const metadata: Metadata = { title: { default: 'Learn', template: '%s · SchemaQuest' } }

export default function LearnLayout({ children }: { children: ReactNode }) { return children }
