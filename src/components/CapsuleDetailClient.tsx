'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Lock, Unlock, Calendar, Globe, Archive, ImageIcon,
  FileText, Play, Music, ChevronLeft, Heart, Send, Trash2, Sparkles
} from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { formatDate, cn } from '@/lib/utils'
import { decrypt, isUnlockable } from '@/lib/encryption'
import { CountdownTimer } from './CountdownTimer'
import { THEME_INFO } from '@/types'
import type { Capsule, MediaFile } from '@/types'

interface CapsuleDetailClientProps {
  capsule: Capsule & { media_files: MediaFile[] }
  isOwner: boolean
  isJustCreated: boolean
  initialLiked?: boolean
}

export function CapsuleDetailClient({
  capsule,
  isOwner,
  isJustCreated,
  initialLiked = false,
}: CapsuleDetailClientProps) {
  const router = useRouter()
  const [unlocked, setUnlocked] = useState(isUnlockable(capsule.unlock_date))
  const [decryptedMessage, setDecryptedMessage] = useState<string | null>(null)
  const [showCelebration, setShowCelebration] = useState(isJustCreated)
  const [selectedMedia, setSelectedMedia] = useState<MediaFile | null>(null)
  const [reaction, setReaction] = useState(capsule.unlock_reaction || '')
  const [reactionSaved, setReactionSaved] = useState(!!capsule.unlock_reaction)
  const [savingReaction, setSavingReaction] = useState(false)
  const [liked, setLiked] = useState(initialLiked)
  const [likeCount, setLikeCount] = useState(capsule.like_count || 0)
  const [deleting, setDeleting] = useState(false)

  const themeInfo = THEME_INFO[capsule.theme || 'daily']

  useEffect(() => {
    if (unlocked && capsule.encrypted_message) {
      try {
        const msg = decrypt(capsule.encrypted_message)
        setDecryptedMessage(msg)
      } catch {
        setDecryptedMessage(null)
      }
    }
  }, [unlocked, capsule.encrypted_message])

  useEffect(() => {
    if (showCelebration) {
      const timer = setTimeout(() => setShowCelebration(false), 5000)
      return () => clearTimeout(timer)
    }
  }, [showCelebration])

  const handleLike = async () => {
    const res = await fetch(`/api/capsules/${capsule.id}/like`, { method: 'POST' })
    const json = await res.json()
    if (res.ok) {
      setLiked(json.liked)
      setLikeCount((prev) => json.liked ? prev + 1 : prev - 1)
    }
  }

  const handleSaveReaction = async () => {
    setSavingReaction(true)
    await fetch(`/api/capsules/${capsule.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ unlock_reaction: reaction }),
    })
    setReactionSaved(true)
    setSavingReaction(false)
  }

  const handleDelete = async () => {
    if (!confirm('정말로 이 타임캡슐을 삭제할까요? 되돌릴 수 없습니다.')) return
    setDeleting(true)
    const res = await fetch(`/api/capsules/${capsule.id}`, { method: 'DELETE' })
    if (res.ok) {
      router.push('/dashboard')
    } else {
      alert('삭제에 실패했습니다.')
      setDeleting(false)
    }
  }

  const mediaFiles = capsule.media_files || []
  const images = mediaFiles.filter((f) => f.file_type === 'image')
  const videos = mediaFiles.filter((f) => f.file_type === 'video')
  const audios = mediaFiles.filter((f) => f.file_type === 'audio')

  return (
    <main className="max-w-4xl mx-auto px-4 sm:px-6 pt-24 pb-16">
      {/* 봉인 완료 축하 배너 */}
      <AnimatePresence>
        {showCelebration && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="mb-8 glass-card-gold border border-amber-500/30 rounded-2xl p-6 text-center"
          >
            <motion.div
              animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="text-4xl mb-3"
            >
              {themeInfo.emoji}
            </motion.div>
            <h2 className="text-xl font-serif font-bold text-amber-400 mb-1">
              타임캡슐이 봉인되었습니다!
            </h2>
            <p className="text-white/60 text-sm">
              {formatDate(capsule.unlock_date)}에 개봉 가능합니다
            </p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 상단 버튼 */}
      <div className="flex items-center justify-between mb-6">
        {isOwner ? (
          <Link href="/dashboard" className="inline-flex items-center gap-1.5 text-white/40 hover:text-white/70 text-sm transition-colors">
            <ChevronLeft className="w-4 h-4" />
            내 캡슐로
          </Link>
        ) : <div />}
        {isOwner && (
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-1.5 text-sm text-red-400/60 hover:text-red-400 transition-colors disabled:opacity-50"
          >
            <Trash2 className="w-4 h-4" />
            {deleting ? '삭제 중...' : '캡슐 삭제'}
          </button>
        )}
      </div>

      {/* 캡슐 헤더 */}
      <div className="glass-card rounded-3xl overflow-hidden border border-white/8 mb-6">
        {/* 커버 이미지 */}
        {capsule.cover_image_url && (
          <div className="relative h-64 sm:h-80">
            <img
              src={capsule.cover_image_url}
              alt={capsule.title}
              className={cn('w-full h-full object-cover', !unlocked && 'blur-md scale-105')}
            />
            {!unlocked && (
              <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
                <Lock className="w-12 h-12 text-white/30" />
              </div>
            )}
          </div>
        )}

        <div className="p-6 sm:p-8">
          {/* 배지 */}
          <div className="flex flex-wrap items-center gap-2 mb-4">
            {/* 테마 배지 */}
            <span className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-gradient-to-r ${themeInfo.color} text-white`}>
              {themeInfo.emoji} {themeInfo.label}
            </span>
            <span className={cn(
              'flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full',
              unlocked
                ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                : 'bg-purple-500/20 text-purple-300 border border-purple-500/30'
            )}>
              {unlocked ? <Unlock className="w-3 h-3" /> : <Lock className="w-3 h-3" />}
              {unlocked ? '열람 가능' : '봉인 중'}
            </span>
            {capsule.is_public && (
              <span className="flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                <Globe className="w-3 h-3" />
                공개
              </span>
            )}
          </div>

          <h1 className="text-2xl sm:text-3xl font-serif font-bold mb-3">{capsule.title}</h1>

          <div className="flex items-center gap-1.5 text-white/40 text-sm mb-6">
            <Calendar className="w-4 h-4" />
            <span>{unlocked ? '개봉일: ' : '봉인 해제: '}{formatDate(capsule.unlock_date)}</span>
          </div>

          {/* 카운트다운 or 개봉 완료 */}
          {unlocked ? (
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-amber-400 font-semibold">
                <Sparkles className="w-5 h-5" />
                <span>봉인 해제! 아래에서 내용을 확인하세요.</span>
              </div>
              {/* 좋아요 */}
              {capsule.is_public && (
                <button
                  onClick={handleLike}
                  className={cn(
                    'flex items-center gap-1.5 px-4 py-2 rounded-xl border transition-all text-sm font-medium',
                    liked
                      ? 'bg-red-500/20 border-red-500/40 text-red-400'
                      : 'glass-card border-white/10 text-white/50 hover:border-red-500/30 hover:text-red-400'
                  )}
                >
                  <Heart className={cn('w-4 h-4', liked && 'fill-current')} />
                  {likeCount}
                </button>
              )}
            </div>
          ) : (
            <CountdownTimer unlockDate={capsule.unlock_date} onUnlock={() => setUnlocked(true)} />
          )}
        </div>
      </div>

      {/* 개봉 후 콘텐츠 */}
      <AnimatePresence>
        {unlocked && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* 편지 */}
            {decryptedMessage && (
              <div className="glass-card-gold rounded-2xl p-6 sm:p-8 border border-amber-500/20">
                <div className="flex items-center gap-2 mb-4 text-amber-400">
                  <FileText className="w-5 h-5" />
                  <h2 className="font-semibold font-serif">과거의 나로부터 온 편지</h2>
                </div>
                <div className="w-full h-px bg-amber-500/20 mb-6" />
                <p className="text-white/80 leading-loose whitespace-pre-wrap font-serif text-lg">
                  {decryptedMessage}
                </p>
              </div>
            )}

            {/* 이미지 */}
            {images.length > 0 && (
              <div className="glass-card rounded-2xl p-6 border border-white/5">
                <div className="flex items-center gap-2 mb-4 text-white/70">
                  <ImageIcon className="w-5 h-5" />
                  <h2 className="font-semibold">사진 ({images.length})</h2>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {images.map((img) => (
                    <button key={img.id} onClick={() => setSelectedMedia(img)} className="aspect-square rounded-xl overflow-hidden hover:ring-2 ring-amber-500/50 transition-all">
                      <img src={img.file_url} alt={img.file_name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-300" />
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 영상 */}
            {videos.length > 0 && (
              <div className="glass-card rounded-2xl p-6 border border-white/5">
                <div className="flex items-center gap-2 mb-4 text-white/70">
                  <Play className="w-5 h-5" />
                  <h2 className="font-semibold">영상 ({videos.length})</h2>
                </div>
                {videos.map((v) => <video key={v.id} src={v.file_url} controls className="w-full rounded-xl mb-3" />)}
              </div>
            )}

            {/* 음성 */}
            {audios.length > 0 && (
              <div className="glass-card rounded-2xl p-6 border border-white/5">
                <div className="flex items-center gap-2 mb-4 text-white/70">
                  <Music className="w-5 h-5" />
                  <h2 className="font-semibold">음성 ({audios.length})</h2>
                </div>
                {audios.map((a) => (
                  <div key={a.id} className="flex items-center gap-3 mb-3">
                    <Music className="w-5 h-5 text-purple-400 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="text-sm text-white/70 mb-1">{a.file_name}</div>
                      <audio src={a.file_url} controls className="w-full" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* 과거의 나에게 답장 (본인만) */}
            {isOwner && (
              <div className="glass-card rounded-2xl p-6 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-4 text-purple-300">
                  <Send className="w-5 h-5" />
                  <h2 className="font-semibold">과거의 나에게 답장하기</h2>
                </div>
                <p className="text-white/40 text-sm mb-4">
                  캡슐을 열어본 지금, 과거의 자신에게 어떤 말을 전하고 싶나요?
                </p>
                <textarea
                  value={reaction}
                  onChange={(e) => { setReaction(e.target.value); setReactionSaved(false) }}
                  placeholder="지금의 나는 이렇게 생각해..."
                  rows={5}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm resize-none leading-relaxed mb-3"
                />
                <button
                  onClick={handleSaveReaction}
                  disabled={savingReaction || reactionSaved || !reaction}
                  className={cn(
                    'flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-medium transition-all',
                    reactionSaved
                      ? 'bg-green-500/20 text-green-400 border border-green-500/30'
                      : 'bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-50'
                  )}
                >
                  {reactionSaved ? '✓ 저장됨' : savingReaction ? '저장 중...' : '답장 저장'}
                </button>
              </div>
            )}

            {/* 다른 사람의 답장 보기 (공개 캡슐) */}
            {!isOwner && capsule.unlock_reaction && (
              <div className="glass-card rounded-2xl p-6 border border-purple-500/20">
                <div className="flex items-center gap-2 mb-4 text-purple-300">
                  <Send className="w-5 h-5" />
                  <h2 className="font-semibold">현재의 나에게서 온 답장</h2>
                </div>
                <p className="text-white/70 leading-relaxed font-serif whitespace-pre-wrap">
                  {capsule.unlock_reaction}
                </p>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* 잠긴 상태 */}
      {!unlocked && (
        <div className="glass-card rounded-2xl p-8 border border-white/5 text-center">
          <div className="text-5xl mb-4">{themeInfo.emoji}</div>
          <h3 className="text-lg font-semibold text-white/60 mb-2">아직 봉인 중입니다</h3>
          <p className="text-white/30 text-sm">개봉일이 되면 과거의 소중한 기억들을 만날 수 있어요</p>
        </div>
      )}

      {/* 이미지 라이트박스 */}
      <AnimatePresence>
        {selectedMedia && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedMedia(null)}
            className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4 cursor-zoom-out"
          >
            <img src={selectedMedia.file_url} alt={selectedMedia.file_name} className="max-w-full max-h-full object-contain rounded-2xl" />
          </motion.div>
        )}
      </AnimatePresence>
    </main>
  )
}
