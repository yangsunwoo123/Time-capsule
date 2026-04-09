import { notFound, redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { CapsuleDetailClient } from '@/components/CapsuleDetailClient'
import type { Capsule, MediaFile } from '@/types'

interface PageProps {
  params: { id: string }
  searchParams: { created?: string }
}

export default async function CapsuleDetailPage({ params, searchParams }: PageProps) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const { data: capsule } = await supabase
    .from('capsules')
    .select('*, media_files(*)')
    .eq('id', params.id)
    .single()

  if (!capsule) notFound()

  // 비공개 캡슐은 본인만
  if (!capsule.is_public && capsule.user_id !== user?.id) {
    redirect('/login')
  }

  const isOwner = user?.id === capsule.user_id
  const isJustCreated = searchParams.created === 'true'

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <CapsuleDetailClient
        capsule={capsule as Capsule & { media_files: MediaFile[] }}
        isOwner={isOwner}
        isJustCreated={isJustCreated}
      />
    </div>
  )
}
