'use client'

import { useState, useEffect } from 'react'
import { getTimeRemaining } from '@/lib/encryption'
import { Lock, Unlock } from 'lucide-react'

interface CountdownTimerProps {
  unlockDate: string
  onUnlock?: () => void
}

export function CountdownTimer({ unlockDate, onUnlock }: CountdownTimerProps) {
  const [timeLeft, setTimeLeft] = useState(getTimeRemaining(unlockDate))

  useEffect(() => {
    const interval = setInterval(() => {
      const remaining = getTimeRemaining(unlockDate)
      setTimeLeft(remaining)

      if (remaining.isUnlocked && onUnlock) {
        onUnlock()
        clearInterval(interval)
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [unlockDate, onUnlock])

  if (timeLeft.isUnlocked) {
    return (
      <div className="flex items-center gap-2 text-amber-400">
        <Unlock className="w-5 h-5" />
        <span className="font-medium">열람 가능!</span>
      </div>
    )
  }

  const units = [
    { label: '일', value: timeLeft.days },
    { label: '시간', value: timeLeft.hours },
    { label: '분', value: timeLeft.minutes },
    { label: '초', value: timeLeft.seconds },
  ]

  return (
    <div>
      <div className="flex items-center gap-2 mb-3 text-white/50 text-sm">
        <Lock className="w-4 h-4" />
        <span>열람까지</span>
      </div>
      <div className="flex gap-3">
        {units.map(({ label, value }) => (
          <div key={label} className="text-center">
            <div className="glass-card rounded-xl w-16 h-16 flex items-center justify-center border border-purple-500/20">
              <span className="text-2xl font-bold text-gold-gradient tabular-nums">
                {String(value).padStart(2, '0')}
              </span>
            </div>
            <div className="text-xs text-white/40 mt-1.5">{label}</div>
          </div>
        ))}
      </div>
    </div>
  )
}
