export type CapsuleTheme = 'daily' | 'birthday' | 'newyear' | 'graduation' | 'travel' | 'love' | 'goal' | 'challenge'

export const THEME_INFO: Record<CapsuleTheme, { label: string; emoji: string; color: string }> = {
  daily:      { label: '일상',     emoji: '📔', color: 'from-slate-600 to-slate-700' },
  birthday:   { label: '생일',     emoji: '🎂', color: 'from-pink-600 to-rose-600' },
  newyear:    { label: '새해 다짐', emoji: '🎊', color: 'from-amber-500 to-orange-500' },
  graduation: { label: '졸업',     emoji: '🎓', color: 'from-blue-600 to-indigo-600' },
  travel:     { label: '여행',     emoji: '✈️', color: 'from-teal-600 to-cyan-600' },
  love:       { label: '사랑',     emoji: '💌', color: 'from-red-500 to-pink-600' },
  goal:       { label: '목표',     emoji: '🎯', color: 'from-purple-600 to-violet-600' },
  challenge:  { label: '챌린지',   emoji: '🏆', color: 'from-yellow-500 to-amber-600' },
}

export interface Capsule {
  id: string
  user_id: string
  title: string
  message: string | null
  encrypted_message: string | null
  unlock_date: string
  is_public: boolean
  cover_image_url: string | null
  status: 'locked' | 'unlocked' | 'expired'
  theme: CapsuleTheme
  unlock_reaction: string | null
  like_count: number
  view_count: number
  created_at: string
  updated_at: string
  media_files?: MediaFile[]
}

export interface MediaFile {
  id: string
  capsule_id: string
  file_name: string
  file_url: string
  file_type: 'image' | 'video' | 'audio' | 'document'
  file_size: number
  created_at: string
}

export interface Profile {
  id: string
  username: string | null
  avatar_url: string | null
  created_at: string
}
