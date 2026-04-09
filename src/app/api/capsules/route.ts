import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { encrypt } from '@/lib/encryption'

export async function POST(request: NextRequest) {
  try {
    // 로그인 확인
    const supabase = createClient()
    const { data: { user }, error: userError } = await supabase.auth.getUser()

    if (userError || !user) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 })
    }

    const body = await request.json()
    const { title, message, unlockDate, isPublic, theme } = body

    if (!title || !unlockDate) {
      return NextResponse.json({ error: '제목과 개봉일은 필수입니다.' }, { status: 400 })
    }

    // Admin 클라이언트로 삽입 (RLS 우회)
    const admin = createAdminClient()

    const encryptedMessage = message ? encrypt(message) : null

    const { data: capsule, error: capsuleError } = await admin
      .from('capsules')
      .insert({
        user_id: user.id,
        title,
        encrypted_message: encryptedMessage,
        unlock_date: new Date(unlockDate).toISOString(),
        is_public: isPublic ?? false,
        theme: theme ?? 'daily',
        status: 'locked',
      })
      .select()
      .single()

    if (capsuleError || !capsule) {
      console.error('Capsule insert error:', capsuleError)
      return NextResponse.json({ error: capsuleError?.message }, { status: 500 })
    }

    return NextResponse.json({ capsule })
  } catch (err: any) {
    console.error('API error:', err)
    return NextResponse.json({ error: err.message }, { status: 500 })
  }
}
