'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useState } from 'react'
import { Menu, X, Archive, LogOut, User } from 'lucide-react'
import { cn } from '@/lib/utils'
import { createClient } from '@/lib/supabase/client'
import { useRouter } from 'next/navigation'

interface NavbarProps {
  user?: { email?: string } | null
}

export function Navbar({ user }: NavbarProps) {
  const [mobileOpen, setMobileOpen] = useState(false)
  const pathname = usePathname()
  const router = useRouter()
  const supabase = createClient()

  const handleLogout = async () => {
    await supabase.auth.signOut()
    router.push('/')
    router.refresh()
  }

  const navLinks = user
    ? [
        { href: '/dashboard', label: '내 캡슐' },
        { href: '/capsule/new', label: '새 캡슐 만들기' },
        { href: '/explore', label: '탐험하기' },
      ]
    : [
        { href: '/#features', label: '특징' },
        { href: '/#how-it-works', label: '사용법' },
        { href: '/explore', label: '탐험하기' },
      ]

  return (
    <nav className="fixed top-0 left-0 right-0 z-50">
      <div
        className="glass-card border-b border-white/5"
        style={{ backdropFilter: 'blur(20px)' }}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* 로고 */}
            <Link href="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-purple-600 to-amber-500 flex items-center justify-center animate-pulse-glow">
                <Archive className="w-4 h-4 text-white" />
              </div>
              <span className="font-serif text-lg font-bold text-gold-gradient">
                타임캡슐
              </span>
            </Link>

            {/* 데스크탑 메뉴 */}
            <div className="hidden md:flex items-center gap-6">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    'text-sm transition-colors duration-200',
                    pathname === link.href
                      ? 'text-amber-400'
                      : 'text-white/60 hover:text-white'
                  )}
                >
                  {link.label}
                </Link>
              ))}
            </div>

            {/* 오른쪽 버튼 */}
            <div className="hidden md:flex items-center gap-3">
              {user ? (
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 text-white/60 text-sm">
                    <User className="w-4 h-4" />
                    <span>{user.email?.split('@')[0]}</span>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    로그아웃
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Link
                    href="/login"
                    className="text-sm text-white/70 hover:text-white transition-colors"
                  >
                    로그인
                  </Link>
                  <Link
                    href="/signup"
                    className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 transition-all duration-200 font-medium"
                  >
                    시작하기
                  </Link>
                </div>
              )}
            </div>

            {/* 모바일 메뉴 버튼 */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="md:hidden p-2 rounded-lg text-white/70 hover:text-white"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 px-4 py-4 space-y-3">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="block text-sm text-white/70 hover:text-white py-2"
              >
                {link.label}
              </Link>
            ))}
            {user ? (
              <button
                onClick={handleLogout}
                className="flex items-center gap-1.5 text-sm text-white/50 hover:text-white transition-colors py-2"
              >
                <LogOut className="w-4 h-4" />
                로그아웃
              </button>
            ) : (
              <div className="flex flex-col gap-2 pt-2">
                <Link href="/login" className="text-sm text-white/70 hover:text-white py-2">로그인</Link>
                <Link
                  href="/signup"
                  className="text-sm px-4 py-2 rounded-lg bg-gradient-to-r from-purple-600 to-purple-700 text-center font-medium"
                >
                  시작하기
                </Link>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  )
}
