import Link from 'next/link'
import { createClient } from '@/lib/supabase/server'
import { Navbar } from '@/components/Navbar'
import { LandingHero } from '@/components/LandingHero'
import { LandingFeatures } from '@/components/LandingFeatures'
import { LandingHowItWorks } from '@/components/LandingHowItWorks'
import { LandingCTA } from '@/components/LandingCTA'

export default async function HomePage() {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  return (
    <div className="min-h-screen">
      <Navbar user={user} />
      <LandingHero user={user} />
      <LandingFeatures />
      <LandingHowItWorks />
      <LandingCTA />
    </div>
  )
}
