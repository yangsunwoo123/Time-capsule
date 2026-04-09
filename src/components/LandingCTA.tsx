'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { Archive, ArrowRight } from 'lucide-react'

export function LandingCTA() {
  return (
    <section className="py-24 px-4">
      <div className="max-w-4xl mx-auto text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="relative rounded-3xl overflow-hidden"
        >
          {/* 배경 */}
          <div className="absolute inset-0 bg-gradient-to-br from-purple-900/60 to-indigo-900/60" />
          <div className="absolute inset-0 border border-purple-500/20 rounded-3xl" />
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3/4 h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent" />

          {/* 글로우 */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="w-64 h-64 rounded-full bg-purple-600/20 blur-[80px]" />
          </div>

          <div className="relative z-10 p-12 md:p-16">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-amber-500 to-orange-500 flex items-center justify-center mx-auto mb-6 shadow-lg shadow-amber-500/30">
              <Archive className="w-8 h-8 text-white" />
            </div>

            <h2 className="text-4xl md:text-5xl font-serif font-bold mb-4">
              지금 바로 시작하세요
            </h2>
            <p className="text-white/60 text-lg mb-8 max-w-xl mx-auto">
              미래의 당신이 고마워할 선물을 만들어보세요.
              첫 번째 타임캡슐은 무료입니다.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="group flex items-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold text-lg transition-all duration-300 shadow-lg shadow-amber-500/30 hover:scale-105"
              >
                무료로 시작하기
                <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
              </Link>
            </div>

            <p className="text-white/30 text-sm mt-6">
              신용카드 불필요 · 언제든지 취소 가능
            </p>
          </div>
        </motion.div>

        {/* 푸터 */}
        <div className="mt-16 text-center text-white/20 text-sm">
          <p>© 2025 타임캡슐. 소중한 추억을 미래로.</p>
        </div>
      </div>
    </section>
  )
}
