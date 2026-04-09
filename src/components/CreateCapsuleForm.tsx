'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { motion, AnimatePresence } from 'framer-motion'
import {
  Archive, Calendar, Lock, Globe, Upload, X, FileImage,
  FileVideo, FileAudio, ArrowRight, Sparkles
} from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { encrypt } from '@/lib/encryption'
import { format, addYears, addMonths, addDays, addSeconds } from 'date-fns'
import { THEME_INFO, type CapsuleTheme } from '@/types'
import { SealAnimation } from './SealAnimation'

interface CreateCapsuleFormProps {
  userId: string
}

const QUICK_DATES = [
  { label: '⚡ 10초 후 (테스트)', getValue: () => addSeconds(new Date(), 10) },
  { label: '1개월 후', getValue: () => addMonths(new Date(), 1) },
  { label: '6개월 후', getValue: () => addMonths(new Date(), 6) },
  { label: '1년 후', getValue: () => addYears(new Date(), 1) },
  { label: '3년 후', getValue: () => addYears(new Date(), 3) },
  { label: '10년 후', getValue: () => addYears(new Date(), 10) },
]

export function CreateCapsuleForm({ userId }: CreateCapsuleFormProps) {
  const router = useRouter()
  const supabase = createClient()
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [step, setStep] = useState(1) // 1: 내용, 2: 설정, 3: 확인
  const [title, setTitle] = useState('')
  const [message, setMessage] = useState('')
  const [unlockDate, setUnlockDate] = useState('')
  const [isPublic, setIsPublic] = useState(false)
  const [theme, setTheme] = useState<CapsuleTheme>('daily')
  const [files, setFiles] = useState<File[]>([])
  const [loading, setLoading] = useState(false)
  const [showSeal, setShowSeal] = useState(false)
  const [pendingRedirect, setPendingRedirect] = useState<string | null>(null)
  const [error, setError] = useState('')

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files || [])
    const maxSize = 50 * 1024 * 1024 // 50MB

    const valid = selected.filter((f) => {
      if (f.size > maxSize) {
        setError(`${f.name}이(가) 50MB를 초과합니다.`)
        return false
      }
      return true
    })

    setFiles((prev) => [...prev, ...valid])
  }

  const removeFile = (index: number) => {
    setFiles((prev) => prev.filter((_, i) => i !== index))
  }

  const getFileIcon = (file: File) => {
    if (file.type.startsWith('image/')) return FileImage
    if (file.type.startsWith('video/')) return FileVideo
    if (file.type.startsWith('audio/')) return FileAudio
    return Archive
  }

  const handleSubmit = async () => {
    if (!title || !unlockDate) {
      setError('제목과 개봉일은 필수입니다.')
      return
    }

    setLoading(true)
    setError('')

    try {
      // API Route로 캡슐 생성 (서버에서 처리 → RLS 우회)
      const res = await fetch('/api/capsules', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title, message, unlockDate, isPublic, theme }),
      })

      const json = await res.json()
      if (!res.ok) throw new Error(json.error || '캡슐 생성 실패')

      const capsule = json.capsule

      // 파일 업로드 (파일이 있을 때만)
      for (const file of files) {
        const fileName = `${capsule.id}/${Date.now()}_${file.name}`
        const { error: uploadError } = await supabase.storage
          .from('capsule-media')
          .upload(fileName, file)

        if (uploadError) throw uploadError

        const { data: { publicUrl } } = supabase.storage
          .from('capsule-media')
          .getPublicUrl(fileName)

        const fileType = file.type.startsWith('image/')
          ? 'image'
          : file.type.startsWith('video/')
          ? 'video'
          : file.type.startsWith('audio/')
          ? 'audio'
          : 'document'

        await fetch(`/api/capsules/${capsule.id}/media`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            file_name: file.name,
            file_url: publicUrl,
            file_type: fileType,
            file_size: file.size,
          }),
        })
      }

      setPendingRedirect(`/capsule/${capsule.id}?created=true`)
      setShowSeal(true)
    } catch (err: any) {
      console.error(err)
      setError(`오류: ${err?.message || JSON.stringify(err)}`)
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      {/* 봉인 애니메이션 */}
      <AnimatePresence>
        {showSeal && (
          <SealAnimation
            onComplete={() => {
              setShowSeal(false)
              if (pendingRedirect) router.push(pendingRedirect)
            }}
          />
        )}
      </AnimatePresence>
      {/* 단계 표시기 */}
      <div className="flex items-center gap-2 mb-8">
        {[1, 2, 3].map((s) => (
          <div key={s} className="flex items-center gap-2">
            <button
              onClick={() => s < step && setStep(s)}
              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                step === s
                  ? 'bg-purple-600 text-white'
                  : step > s
                  ? 'bg-amber-500 text-black cursor-pointer hover:bg-amber-400'
                  : 'bg-white/10 text-white/30'
              }`}
            >
              {step > s ? '✓' : s}
            </button>
            {s < 3 && (
              <div
                className={`h-px w-8 sm:w-16 transition-colors ${
                  step > s ? 'bg-amber-500' : 'bg-white/10'
                }`}
              />
            )}
          </div>
        ))}
        <span className="ml-2 text-white/40 text-sm">
          {step === 1 ? '내용 작성' : step === 2 ? '캡슐 설정' : '최종 확인'}
        </span>
      </div>

      <AnimatePresence mode="wait">
        {/* 단계 1: 내용 작성 */}
        {step === 1 && (
          <motion.div
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card rounded-2xl p-6 border border-white/5">
              <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-400" />
                캡슐에 담을 이야기
              </h2>

              {/* 테마 선택 */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-white/70 mb-2">
                  캡슐 테마
                </label>
                <div className="grid grid-cols-4 gap-2">
                  {(Object.entries(THEME_INFO) as [CapsuleTheme, typeof THEME_INFO[CapsuleTheme]][]).map(([key, info]) => (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setTheme(key)}
                      className={`flex flex-col items-center gap-1 py-2 px-1 rounded-xl border text-xs transition-all ${
                        theme === key
                          ? 'border-amber-500/60 bg-amber-500/10 text-white'
                          : 'border-white/10 text-white/40 hover:border-white/20 hover:text-white/60'
                      }`}
                    >
                      <span className="text-lg">{info.emoji}</span>
                      <span>{info.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* 제목 */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-white/70 mb-2">
                  캡슐 이름 <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="예: 2025년 여름의 기억"
                  maxLength={100}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                />
                <div className="text-right text-white/20 text-xs mt-1">{title.length}/100</div>
              </div>

              {/* 편지/메시지 */}
              <div className="mb-5">
                <label className="block text-sm font-medium text-white/70 mb-2">
                  미래의 나에게 쓰는 편지
                </label>
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="지금 이 순간의 감정, 목표, 소망을 자유롭게 적어보세요..."
                  rows={8}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm resize-none leading-relaxed"
                />
              </div>

              {/* 파일 업로드 */}
              <div>
                <label className="block text-sm font-medium text-white/70 mb-2">
                  추억 파일 추가 <span className="text-white/30 text-xs">(사진, 영상, 음성 / 각 50MB)</span>
                </label>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full border-2 border-dashed border-white/15 hover:border-purple-500/50 rounded-xl p-6 flex flex-col items-center gap-3 transition-colors group"
                >
                  <Upload className="w-8 h-8 text-white/30 group-hover:text-purple-400 transition-colors" />
                  <span className="text-white/40 text-sm group-hover:text-white/60 transition-colors">
                    클릭하여 파일 선택
                  </span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  multiple
                  accept="image/*,video/*,audio/*,.pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />

                {/* 선택된 파일 목록 */}
                {files.length > 0 && (
                  <div className="mt-3 space-y-2">
                    {files.map((file, i) => {
                      const FileIcon = getFileIcon(file)
                      return (
                        <div
                          key={i}
                          className="flex items-center gap-3 glass-card rounded-xl px-3 py-2.5 border border-white/5"
                        >
                          <FileIcon className="w-4 h-4 text-purple-400 flex-shrink-0" />
                          <span className="text-sm text-white/70 flex-1 truncate">{file.name}</span>
                          <span className="text-xs text-white/30">
                            {(file.size / 1024 / 1024).toFixed(1)}MB
                          </span>
                          <button
                            onClick={() => removeFile(i)}
                            className="text-white/30 hover:text-red-400 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      )
                    })}
                  </div>
                )}
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={() => {
                if (!title) { setError('캡슐 이름을 입력해주세요.'); return }
                setError('')
                setStep(2)
              }}
              className="w-full flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-semibold transition-all duration-200"
            >
              다음 단계
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {/* 단계 2: 설정 */}
        {step === 2 && (
          <motion.div
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card rounded-2xl p-6 border border-white/5">
              <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-amber-400" />
                봉인 설정
              </h2>

              {/* 개봉일 */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-white/70 mb-3">
                  개봉일 <span className="text-red-400">*</span>
                </label>

                {/* 빠른 선택 */}
                <div className="flex flex-wrap gap-2 mb-3">
                  {QUICK_DATES.map(({ label, getValue }) => (
                    <button
                      key={label}
                      type="button"
                      onClick={() => setUnlockDate(format(getValue(), "yyyy-MM-dd'T'HH:mm"))}
                      className="text-xs px-3 py-1.5 rounded-lg glass-card border border-white/10 hover:border-purple-500/40 text-white/60 hover:text-white transition-all"
                    >
                      {label}
                    </button>
                  ))}
                </div>

                <input
                  type="datetime-local"
                  value={unlockDate}
                  onChange={(e) => setUnlockDate(e.target.value)}
                  min={format(new Date(), "yyyy-MM-dd'T'HH:mm")}
                  className="input-dark w-full px-4 py-3 rounded-xl text-sm"
                  style={{ colorScheme: 'dark' }}
                />
              </div>

              {/* 공개 여부 */}
              <div>
                <label className="block text-sm font-medium text-white/70 mb-3">
                  공개 설정
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setIsPublic(false)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      !isPublic
                        ? 'border-purple-500/60 bg-purple-500/10 text-white'
                        : 'border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    <Lock className="w-6 h-6" />
                    <span className="text-sm font-medium">비공개</span>
                    <span className="text-xs text-white/40 text-center">나만 볼 수 있어요</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPublic(true)}
                    className={`flex flex-col items-center gap-2 p-4 rounded-xl border transition-all ${
                      isPublic
                        ? 'border-amber-500/60 bg-amber-500/10 text-white'
                        : 'border-white/10 text-white/40 hover:border-white/20'
                    }`}
                  >
                    <Globe className="w-6 h-6" />
                    <span className="text-sm font-medium">공개</span>
                    <span className="text-xs text-white/40 text-center">개봉 후 모두 공유</span>
                  </button>
                </div>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-4 rounded-xl glass-card border border-white/10 hover:border-white/20 text-white/70 hover:text-white font-medium transition-all"
              >
                이전
              </button>
              <button
                onClick={() => {
                  if (!unlockDate) { setError('개봉일을 선택해주세요.'); return }
                  setError('')
                  setStep(3)
                }}
                className="flex-2 flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-semibold transition-all"
              >
                다음 단계
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}

        {/* 단계 3: 확인 및 봉인 */}
        {step === 3 && (
          <motion.div
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="glass-card rounded-2xl p-6 border border-white/5">
              <h2 className="text-lg font-semibold mb-5 flex items-center gap-2">
                <Archive className="w-5 h-5 text-amber-400" />
                봉인 전 최종 확인
              </h2>

              <div className="space-y-4">
                <div className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">캡슐 이름</span>
                  <span className="text-white font-medium text-sm">{title}</span>
                </div>
                <div className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">개봉일</span>
                  <span className="text-white font-medium text-sm">
                    {unlockDate ? new Date(unlockDate).toLocaleString('ko-KR') : '-'}
                  </span>
                </div>
                <div className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">공개 설정</span>
                  <span className={`text-sm font-medium ${isPublic ? 'text-amber-400' : 'text-purple-400'}`}>
                    {isPublic ? '공개' : '비공개'}
                  </span>
                </div>
                <div className="flex justify-between py-3 border-b border-white/5">
                  <span className="text-white/50 text-sm">편지</span>
                  <span className="text-white/70 text-sm">{message ? `${message.slice(0, 20)}...` : '없음'}</span>
                </div>
                <div className="flex justify-between py-3">
                  <span className="text-white/50 text-sm">첨부 파일</span>
                  <span className="text-white/70 text-sm">{files.length}개</span>
                </div>
              </div>

              {/* 경고 메시지 */}
              <div className="mt-5 bg-amber-500/10 border border-amber-500/20 rounded-xl p-4">
                <p className="text-amber-400/80 text-sm text-center">
                  ⚠️ 봉인 후에는 개봉일 전까지 내용을 수정하거나 볼 수 없습니다
                </p>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl px-4 py-3 text-red-400 text-sm">
                {error}
              </div>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(2)}
                disabled={loading}
                className="flex-1 py-4 rounded-xl glass-card border border-white/10 hover:border-white/20 text-white/70 hover:text-white font-medium transition-all disabled:opacity-50"
              >
                이전
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 flex items-center justify-center gap-2 py-4 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-400 hover:to-orange-400 text-black font-bold transition-all disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    지금 봉인하기
                  </>
                )}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
