import type { Metadata } from 'next'
import './globals.css'
import { StarsBackground } from '@/components/StarsBackground'

export const metadata: Metadata = {
  title: '타임캡슐 — 미래의 나에게',
  description: '소중한 추억을 디지털로 봉인하고, 미래의 당신에게 전달하세요.',
  keywords: ['타임캡슐', '디지털', '추억', '미래', '편지'],
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-capsule-dark text-white antialiased">
        <StarsBackground />
        <div className="relative z-10">
          {children}
        </div>
      </body>
    </html>
  )
}
