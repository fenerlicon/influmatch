export type PlatformType = 'instagram' | 'tiktok' | 'youtube' | 'kick'
import type { Availability } from '@/lib/profile/availability-shared'

export interface DiscoverInfluencer {
    id: string
    full_name: string | null
    username: string | null
    category: string | null
    city?: string | null
    avatar_url: string | null
    spotlight_active: boolean | null
    displayed_badges?: string[] | null
    verification_status?: 'pending' | 'verified' | 'rejected' | null
    platform?: PlatformType
    platforms?: PlatformType[]
    platforms_data?: {
        platform: PlatformType
        follower_count: number | null
        /** Etkileşim oranı (yüzde); keşif filtresi ve sıralaması için. */
        engagement_rate?: number | null
        followers: string
        engagement: string
    }[]
    stats?: {
        followers: string
        engagement: string
        avg_likes?: string
        avg_views?: string
        avg_comments?: string
    }
    creator_type?: 'influencer' | 'ugc' | 'both' | null
    /** Müsaitlik (3.19); yoksa "iş alıyorum". */
    availability?: Availability | null
    matchScore?: number
    matchReasons?: string[]
    /** Liyakat puanı; yalnızca 0₺ döneminde dolu (lib/discovery/merit-ranking.ts). Doluysa ızgara Spotlight önceliği uygulamaz. */
    merit_score?: number
}
