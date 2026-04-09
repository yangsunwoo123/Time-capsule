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

    const body = await request.json()
    const { file_name, file_url, file_type, file_size } = body

    const admin = createAdminClient()

    // 커버 이미지 설정 (첫 번째 이미지)
    if (file_type === 'image') {
      const { data: existing } = await admin
        .from('capsules')
        .select('cover_image_url')
        .eq('id', params.id)
        .single()

      if (existing && !existing.cover_image_url) {
        await admin
          .from('capsules')
          .update({ cover_image_url: file_url })
          .eq('id', params.id)
      }
    }

    const { error } = await admin.from('media_files').insert({
      capsule_id: params.id,
      file_name,
      file_url,
      file_type,
      file_size,
    })

    if (error) throw error

    return NextResponse.json({ success: true })
  } catch (err: any) {
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
