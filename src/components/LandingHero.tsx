'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Archive, ArrowRight, Sparkles } from 'lucide-react'

interface LandingHeroProps {
  user?: { email?: string } | null
}

export function LandingHero({ user }: LandingHeroProps) {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* 중앙 글로우 효과 */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-[600px] h-[600px] rounded-full bg-purple-600/10 blur-[120px]" />
      </div>

      <div className="max-w-5xl mx-auto px-4 text-center relative z-10">
        {/* 배지 */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="inline-flex items-center gap-2 glass-card border border-purple-500/30 rounded-full px-4 py-2 text-sm text-purple-300 mb-8"
        >
          <Sparkles className="w-4 h-4 text-amber-400" />
          디지털로 봉인하는 나만의 시간
        </motion.div>

        {/* 메인 타이틀 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.1 }}
        >
          <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight mb-6">
            <span className="text-white">미래의 나에게</span>
            <br />
            <span className="text-gold-gradient">전하는 이야기</span>
          </h1>
        </motion.div>

        {/* 서브 텍스트 */}
        <motion.p
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="text-lg md:text-xl text-white/60 max-w-2xl mx-auto mb-12 leading-relaxed"
        >
          소중한 추억, 편지, 사진을 디지털 캡슐에 봉인하세요.
          <br />
          설정한 날짜가 되면 과거의 당신이 미래의 당신을 만납니다.
        </motion.p>

        {/* CTA 버튼 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.3 }}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Link
            href={user ? '/capsule/new' : '/signup'}
            className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-semibold text-lg transition-all duration-300 shadow-lg shadow-purple-500/25 hover:shadow-purple-500/40 hover:scale-105"
          >
            <Archive className="w-5 h-5" />
            {user ? '새 캡슐 만들기' : '무료로 시작하기'}
            <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
          </Link>
          <Link
            href="/explore"
            className="flex items-center gap-2 px-8 py-4 rounded-2xl glass-card border border-white/10 hover:border-white/20 text-white/80 hover:text-white font-semibold text-lg transition-all duration-300"
          >
            공개 캡슐 보기
          </Link>
        </motion.div>

        {/* 떠있는 캡슐 아이콘 */}
        <motion.div
          initial={{ opacity: 0, scale: 0.5 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          className="mt-24 flex justify-center"
        >
          <div className="animate-float">
            <div className="relative w-40 h-40 mx-auto">
              {/* 외부 링 */}
              <div className="absolute inset-0 rounded-full border-2 border-purple-500/20 animate-ping" style={{ animationDuration: '3s' }} />
              <div className="absolute inset-2 rounded-full border border-amber-500/20" />

              {/* 캡슐 아이콘 */}
              <div className="absolute inset-0 flex items-center justify-center animate-pulse-glow rounded-full">
                <div className="w-24 h-24 rounded-full bg-gradient-to-br from-purple-700 to-indigo-900 flex items-center justify-center shadow-2xl shadow-purple-500/50">
                  <Archive className="w-10 h-10 text-amber-400" />
                </div>
              </div>

              {/* 주변 별들 */}
              {[...Array(6)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-2 h-2 rounded-full bg-amber-400"
                  style={{
                    top: `${50 + 45 * Math.sin((i * Math.PI * 2) / 6)}%`,
                    left: `${50 + 45 * Math.cos((i * Math.PI * 2) / 6)}%`,
                  }}
                  animate={{
                    scale: [1, 1.5, 1],
                    opacity: [0.5, 1, 0.5],
                  }}
                  transition={{
                    duration: 2,
                    delay: i * 0.3,
                    repeat: Infinity,
                  }}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* 통계 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.8 }}
          className="mt-16 flex flex-col sm:flex-row items-center justify-center gap-8 text-center"
        >
          {[
            { number: '∞', label: '저장 가능한 추억' },
            { number: 'AES-256', label: '군사급 암호화' },
            { number: '100년', label: '최대 봉인 기간' },
          ].map((stat) => (
            <div key={stat.label}>
              <div className="text-2xl font-bold text-gold-gradient">{stat.number}</div>
              <div className="text-sm text-white/40 mt-1">{stat.label}</div>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
