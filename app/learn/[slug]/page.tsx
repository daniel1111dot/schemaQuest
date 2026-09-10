import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import { lessons } from '@/lib/curriculum'
import { LessonPlayer } from '@/components/lesson-player'

export function generateStaticParams() { return lessons.map((lesson) => ({ slug: lesson.id })) }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params
  const lesson = lessons.find((item) => item.id === slug)
  return { title: lesson?.title ?? 'Lesson' }
}
export default async function LessonPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const lesson = lessons.find((item) => item.id === slug)
  if (!lesson) notFound()
  return <LessonPlayer key={lesson.id} lesson={lesson} />
}
