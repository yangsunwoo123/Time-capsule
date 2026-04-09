import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    }

    const admin = createAdminClient()

    // 이미 좋아요 했는지 확인
    const { data: existing } = await admin
      .from('capsule_likes')
      .select('id')
      .eq('capsule_id', params.id)
      .eq('user_id', user.id)
      .single()

    if (existing) {
      // 좋아요 취소
      await admin.from('capsule_likes').delete().eq('id', existing.id)
      return NextResponse.json({ liked: false })
    } else {
      // 좋아요 추가
      await admin.from('capsule_likes').insert({
        capsule_id: params.id,
        user_id: user.id,
      })
      return NextResponse.json({ liked: true })
    }
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
