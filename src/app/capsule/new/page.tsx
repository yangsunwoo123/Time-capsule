import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { CreateCapsuleForm } from '@/components/CreateCapsuleForm'

export default async function NewCapsulePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    redirect('/login')
  }

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-24 pb-16">
        <div className="mb-10">
          <h1 className="text-3xl font-serif font-bold text-gold-gradient mb-2">
            새 타임캡슐 만들기
          </h1>
          <p className="text-white/50">
            미래의 당신에게 전할 이야기를 담아보세요
          </p>
        </div>
        <CreateCapsuleForm userId={user.id} />
      </main>
    </div>
  )
}
