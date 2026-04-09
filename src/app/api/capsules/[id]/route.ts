import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// 캡슐 삭제
export async function DELETE(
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

    // 본인 캡슐인지 확인
    const { data: capsule } = await admin
      .from('capsules')
      .select('user_id, cover_image_url')
      .eq('id', params.id)
      .single()

    if (!capsule) {
      return NextResponse.json({ error: '캡슐을 찾을 수 없습니다.' }, { status: 404 })
    }
    if (capsule.user_id !== user.id) {
      return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
    }

    // Storage 파일 삭제
    const { data: mediaFiles } = await admin
      .from('media_files')
      .select('file_url')
      .eq('capsule_id', params.id)

    if (mediaFiles && mediaFiles.length > 0) {
      const paths = mediaFiles.map((f) => {
        const url = new URL(f.file_url)
        const parts = url.pathname.split('/capsule-media/')
        return parts[1] || ''
      }).filter(Boolean)

      if (paths.length > 0) {
        await admin.storage.from('capsule-media').remove(paths)
      }
    }

    // DB에서 캡슐 삭제 (media_files는 CASCADE로 자동 삭제)
    const { error: deleteError } = await admin
      .from('capsules')
      .delete()
      .eq('id', params.id)

    if (deleteError) throw deleteError

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}

// 캡슐 답장(반응) 저장
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const supabase = createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()
    if (userError || !user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    }

    const { unlock_reaction } = await request.json()
    const admin = createAdminClient()

    const { data: capsule } = await admin
      .from('capsules')
      .select('user_id')
      .eq('id', params.id)
      .single()

    if (!capsule || capsule.user_id !== user.id) {
      return NextResponse.json({ error: '권한이 없습니다.' }, { status: 403 })
    }

    const { error } = await admin
      .from('capsules')
      .update({ unlock_reaction })
      .eq('id', params.id)

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
