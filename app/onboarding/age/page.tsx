import { redirect } from 'next/navigation'
import { createSupabaseServerClient } from '@/utils/supabase/server'
import OnboardingShell from '@/components/onboarding/OnboardingShell'
import AgeForm from '@/components/onboarding/AgeForm'
import { needsAgeConfirmation } from '@/lib/account/age'

export const dynamic = 'force-dynamic'

/** 18 yaş onayı (2026-12-07): influencer / UGC / marka panele girmeden önce bir kez (app/dashboard/layout.tsx). */
export default async function OnboardingAgePage() {
  const supabase = createSupabaseServerClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase.from('users').select('role, username, full_name').eq('id', user.id).maybeSingle()
  if (!profile?.username || !profile.full_name) redirect('/onboarding')
  if (!(await needsAgeConfirmation(user.id, profile.role as string | null))) redirect('/dashboard')

  return (
    <OnboardingShell eyebrow="Son bir adım" title="Yaş onayı" description="Hesabını kullanmaya devam etmek için 18 yaşını doldurduğunu onaylaman gerekiyor.">
      <AgeForm />
    </OnboardingShell>
  )
}
