import { redirect } from 'next/navigation'
import { worksHref } from '@/lib/offers/works'

export default function InfluencerOffersPage() {
  redirect(worksHref('offers'))
}
