import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { CapsuleCard } from '@/components/CapsuleCard'
import { Telescope } from 'lucide-react'
import type { Capsule } from '@/types'

export default async function ExplorePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  // 공개 + 열람 가능한 캡슐만 표시
  const { data: capsules } = await supabase
    .from('capsules')
    .select('*')
    .eq('is_public', true)
    .lte('unlock_date', new Date().toISOString())
    .order('unlock_date', { ascending: false })
    .limit(24)

  const typedCapsules = (capsules || []) as Capsule[]

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* 헤더 */}
        <div className="text-center mb-12">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-teal-600 to-cyan-600 flex items-center justify-center mx-auto mb-4 shadow-lg shadow-teal-500/30">
            <Telescope className="w-7 h-7 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif font-bold text-gold-gradient mb-3">
            공개 타임캡슐 탐험
          </h1>
          <p className="text-white/50 max-w-xl mx-auto">
            다른 사람들이 과거의 자신에게 남긴 이야기들을 만나보세요
          </p>
        </div>

        {/* 캡슐 그리드 */}
        {typedCapsules.length === 0 ? (
          <div className="text-center py-20">
            <div className="text-white/20 text-6xl mb-4">🌌</div>
            <h3 className="text-white/40 text-lg">아직 공개된 캡슐이 없어요</h3>
            <p className="text-white/20 text-sm mt-2">첫 번째 공개 캡슐의 주인공이 되어보세요!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {typedCapsules.map((capsule, i) => (
              <CapsuleCard key={capsule.id} capsule={capsule} index={i} />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
