import CryptoJS from 'crypto-js'

const SECRET_KEY = process.env.NEXT_PUBLIC_ENCRYPTION_SECRET || process.env.ENCRYPTION_SECRET || 'timecapsule-default-key-change-in-prod'

/**
 * 텍스트 콘텐츠를 AES-256으로 암호화
 */
export function encrypt(text: string): string {
  return CryptoJS.AES.encrypt(text, SECRET_KEY).toString()
}

/**
 * 암호화된 텍스트를 복호화
 */
export function decrypt(ciphertext: string): string {
  const bytes = CryptoJS.AES.decrypt(ciphertext, SECRET_KEY)
  return bytes.toString(CryptoJS.enc.Utf8)
}

/**
 * 타임캡슐이 잠금 해제 가능한지 확인
 */
export function isUnlockable(unlockDate: string): boolean {
  return new Date() >= new Date(unlockDate)
}

/**
 * 남은 시간을 계산
 */
export function getTimeRemaining(unlockDate: string) {
  const now = new Date()
  const target = new Date(unlockDate)
  const diff = target.getTime() - now.getTime()

  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isUnlocked: true }
  }

  const days = Math.floor(diff / (1000 * 60 * 60 * 24))
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60))
  const seconds = Math.floor((diff % (1000 * 60)) / 1000)

  return { days, hours, minutes, seconds, isUnlocked: false }
}
