'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { motion } from 'framer-motion'
import { Lock, Unlock, Calendar, Trash2, Heart } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { isUnlockable } from '@/lib/encryption'
import { THEME_INFO } from '@/types'
import type { Capsule } from '@/types'

interface CapsuleCardProps {
  capsule: Capsule
  index?: number
  showDelete?: boolean
}

export function CapsuleCard({ capsule, index = 0, showDelete = false }: CapsuleCardProps) {
  const router = useRouter()
  const unlocked = isUnlockable(capsule.unlock_date)
  const themeInfo = THEME_INFO[capsule.theme || 'daily']

  const handleDelete = async (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    if (!confirm('이 타임캡슐을 삭제할까요?')) return
    const res = await fetch(`/api/capsules/${capsule.id}`, { method: 'DELETE' })
    if (res.ok) router.refresh()
    else alert('삭제에 실패했습니다.')
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.08, duration: 0.5 }}
      className="relative group"
    >
      {/* 삭제 버튼 */}
      {showDelete && (
        <button
          onClick={handleDelete}
          className="absolute top-2 right-2 z-20 w-7 h-7 rounded-lg bg-black/60 backdrop-blur-sm flex items-center justify-center text-white/40 hover:text-red-400 hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100"
          title="삭제"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>
      )}

      <Link href={`/capsule/${capsule.id}`}>
        <div className={`relative rounded-2xl overflow-hidden cursor-pointer transition-all duration-300 hover:scale-[1.02] hover:shadow-2xl ${
          unlocked
            ? 'glass-card-gold hover:shadow-amber-500/20'
            : 'glass-card hover:shadow-purple-500/20'
        }`}>
          {/* 커버 이미지 or 플레이스홀더 */}
          <div className="relative h-44 overflow-hidden">
            {capsule.cover_image_url ? (
              <img
                src={capsule.cover_image_url}
                alt={capsule.title}
                className={`w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 ${!unlocked ? 'blur-sm' : ''}`}
              />
            ) : (
              <div className={`w-full h-full flex items-center justify-center bg-gradient-to-br ${themeInfo.color} opacity-60`}>
                <span className="text-5xl">{themeInfo.emoji}</span>
              </div>
            )}

            {/* 잠금 오버레이 */}
            {!unlocked && (
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end justify-start p-3">
                <div className="flex items-center gap-1.5 text-white/60 text-xs">
                  <Lock className="w-3.5 h-3.5" />
                  <span>봉인됨</span>
                </div>
              </div>
            )}

            {/* 열람 가능 배지 */}
            {unlocked && (
              <div className="absolute top-3 left-3 flex items-center gap-1.5 bg-amber-500/90 backdrop-blur-sm text-black text-xs font-bold px-2.5 py-1 rounded-full">
                <Unlock className="w-3 h-3" />
                열람 가능
              </div>
            )}

            {/* 테마 이모지 */}
            <div className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-sm flex items-center justify-center text-base">
              {themeInfo.emoji}
            </div>
          </div>

          {/* 카드 내용 */}
          <div className="p-4">
            <h3 className="font-semibold text-base mb-1 group-hover:text-amber-300 transition-colors line-clamp-1">
              {capsule.title}
            </h3>

            <div className="flex items-center justify-between mt-2">
              <div className="flex items-center gap-1.5 text-white/40 text-xs">
                <Calendar className="w-3.5 h-3.5" />
                <span>{formatDate(capsule.unlock_date)}</span>
              </div>
              {capsule.is_public && capsule.like_count > 0 && (
                <div className="flex items-center gap-1 text-red-400/60 text-xs">
                  <Heart className="w-3 h-3 fill-current" />
                  {capsule.like_count}
                </div>
              )}
            </div>
          </div>

          {/* 하단 글로우 라인 */}
          <div className={`absolute bottom-0 left-0 right-0 h-0.5 transition-all duration-300 opacity-0 group-hover:opacity-100 ${
            unlocked
              ? 'bg-gradient-to-r from-amber-500 to-yellow-300'
              : 'bg-gradient-to-r from-purple-600 to-violet-400'
          }`} />
        </div>
      </Link>
    </motion.div>
  )
}
