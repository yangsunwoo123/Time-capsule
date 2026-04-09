'use client'

import { motion } from 'framer-motion'
import { Archive } from 'lucide-react'

interface SealAnimationProps {
  onComplete: () => void
}

export function SealAnimation({ onComplete }: SealAnimationProps) {
  return (
    <motion.div
      className="seal-overlay"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <div className="text-center">
        {/* 별빛 파티클 */}
        {[...Array(12)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 rounded-full bg-amber-400"
            initial={{ opacity: 0, scale: 0, x: 0, y: 0 }}
            animate={{
              opacity: [0, 1, 0],
              scale: [0, 1.5, 0],
              x: Math.cos((i * Math.PI * 2) / 12) * (80 + Math.random() * 60),
              y: Math.sin((i * Math.PI * 2) / 12) * (80 + Math.random() * 60),
            }}
            transition={{ delay: 0.6 + i * 0.05, duration: 0.8 }}
            style={{ left: '50%', top: '50%' }}
          />
        ))}

        {/* 봉인 원 */}
        <motion.div
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 15, delay: 0.2 }}
          className="relative w-36 h-36 mx-auto mb-8"
        >
          {/* 외부 링 */}
          <motion.div
            className="absolute inset-0 rounded-full border-2 border-amber-500/40"
            animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0, 0.4] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          {/* 밀랍 도장 */}
          <div className="w-full h-full rounded-full bg-gradient-to-br from-red-700 via-red-600 to-red-800 flex items-center justify-center shadow-2xl shadow-red-500/50">
            <motion.div
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20, delay: 0.4 }}
            >
              <Archive className="w-14 h-14 text-amber-300" />
            </motion.div>
          </div>
        </motion.div>

        {/* 텍스트 */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.7 }}
        >
          <h2 className="text-3xl font-serif font-bold shimmer-text mb-2">
            봉인 완료
          </h2>
          <p className="text-white/50 text-sm">타임캡슐이 안전하게 잠겼습니다</p>
        </motion.div>

        {/* 완료 후 자동 전환 */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          onAnimationComplete={onComplete}
        />
      </div>
    </motion.div>
  )
}
