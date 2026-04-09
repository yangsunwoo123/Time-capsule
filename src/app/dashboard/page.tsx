import { redirect } from 'next/navigation'
import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { CapsuleCard } from '@/components/CapsuleCard'
import { Plus, Archive, Lock, Unlock } from 'lucide-react'
import type { Capsule } from '@/types'

export default async function DashboardPage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  const { data: capsules } = await supabase
    .from('capsules')
    .select('*')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })

  const typedCapsules = (capsules || []) as Capsule[]
  const lockedCount = typedCapsules.filter(
    (c) => new Date(c.unlock_date) > new Date()
  ).length
  const unlockedCount = typedCapsules.filter(
    (c) => new Date(c.unlock_date) <= new Date()
  ).length

  return (
    <div className="min-h-screen">
      <Navbar user={user} />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16">
        {/* 헤더 */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <h1 className="text-3xl font-serif font-bold text-gold-gradient mb-1">
              나의 타임캡슐
            </h1>
            <p className="text-white/50">
              {user.email?.split('@')[0]}님의 소중한 추억들
            </p>
          </div>
          <Link
            href="/capsule/new"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-medium transition-all duration-200 shadow-lg shadow-purple-500/20 hover:scale-105 self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            새 캡슐 만들기
          </Link>
        </div>

        {/* 통계 카드 */}
        <div className="grid grid-cols-3 gap-4 mb-10">
          {[
            { icon: Archive, label: '전체', value: typedCapsules.length, color: 'text-purple-400' },
            { icon: Lock, label: '봉인 중', value: lockedCount, color: 'text-amber-400' },
            { icon: Unlock, label: '열람 가능', value: unlockedCount, color: 'text-green-400' },
          ].map((stat) => (
            <div key={stat.label} className="glass-card rounded-2xl p-4 border border-white/5 text-center">
              <stat.icon className={`w-5 h-5 mx-auto mb-2 ${stat.color}`} />
              <div className="text-2xl font-bold">{stat.value}</div>
              <div className="text-xs text-white/40 mt-0.5">{stat.label}</div>
            </div>
          ))}
        </div>

        {/* 캡슐 목록 */}
        {typedCapsules.length === 0 ? (
          <EmptyState />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {typedCapsules.map((capsule, i) => (
              <CapsuleCard key={capsule.id} capsule={capsule} index={i} showDelete />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}

function EmptyState() {
  return (
    <div className="text-center py-24">
      <div className="w-20 h-20 rounded-full bg-gradient-to-br from-purple-900 to-indigo-900 flex items-center justify-center mx-auto mb-6 border border-purple-500/20">
        <Archive className="w-10 h-10 text-purple-400" />
      </div>
      <h3 className="text-xl font-serif font-bold mb-2 text-white/80">
        첫 번째 타임캡슐을 만들어보세요
      </h3>
      <p className="text-white/40 mb-8 max-w-sm mx-auto">
        소중한 추억, 편지, 사진을 봉인하고 미래의 자신에게 선물하세요
      </p>
      <Link
        href="/capsule/new"
        className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-purple-600 to-purple-700 hover:from-purple-500 hover:to-purple-600 text-white font-medium transition-all duration-200"
      >
        <Plus className="w-4 h-4" />
        첫 캡슐 만들기
      </Link>
    </div>
  )
}
