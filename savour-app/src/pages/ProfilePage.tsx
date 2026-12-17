import { Link, useParams } from 'react-router-dom'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { CalendarDays, Globe, MapPin, NotebookPen, Settings, UserCheck, UserPlus, UserX } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/hooks/useAuth'
import { useRequireAuth } from '@/hooks/useInteractions'
import { useAuthorRecipes } from '@/hooks/useRecipes'
import { useDocumentTitle } from '@/hooks/useLocalStorage'
import { queryKeys } from '@/lib/queryClient'
import { errorMessage, formatCount } from '@/lib/utils'
import { fetchProfileByUsername, fetchProfileStats, isFollowing, setFollowing } from '@/services/profiles'
import type { Profile } from '@/types/recipe'
import { Avatar } from '@/components/ui/Avatar'
import { Button, ButtonLink } from '@/components/ui/Button'
import { EmptyState, ErrorState, PageLoader } from '@/components/ui/Feedback'
import { RecipeGrid } from '@/components/recipe/RecipeCard'

export function ProfilePage() {
  const { username = '' } = useParams()
  const { data: profile, isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.profile(username),
    queryFn: () => fetchProfileByUsername(username),
  })
  useDocumentTitle(profile ? `${profile.display_name} (@${profile.username})` : isLoading ? null : 'Cook not found')

  if (isLoading) return <PageLoader message="Finding this cook…" />
  if (isError) return <div className="container-page pt-16"><ErrorState onRetry={() => refetch()} /></div>
  if (!profile) {
    return (
      <div className="container-page pt-16">
        <EmptyState
          icon={<UserX className="h-6 w-6" />}
          title="We couldn't find that cook."
          description={`There's no one called @${username} on Savour.`}
          action={<ButtonLink to="/explore">Explore recipes</ButtonLink>}
        />
      </div>
    )
  }
  return <ProfileView profile={profile} />
}

function ProfileView({ profile }: { profile: Profile }) {
  const { user } = useAuth()
  const isMe = user?.id === profile.id
  const qc = useQueryClient()
  const requireAuth = useRequireAuth()

  const stats = useQuery({ queryKey: queryKeys.profileStats(profile.id), queryFn: () => fetchProfileStats(profile.id) })
  const recipes = useAuthorRecipes(profile.id, false)
  const following = useQuery({
    queryKey: queryKeys.isFollowing(user?.id ?? '', profile.id),
    queryFn: () => isFollowing(user!.id, profile.id),
    enabled: Boolean(user && !isMe),
  })

  const follow = useMutation({
    mutationFn: (next: boolean) => setFollowing(user!.id, profile.id, next),
    onMutate: (next) => {
      qc.setQueryData(queryKeys.isFollowing(user!.id, profile.id), next)
    },
    onSuccess: (_d, next) => {
      toast.success(next ? `You're now following ${profile.display_name}.` : `Unfollowed ${profile.display_name}.`)
    },
    onError: (e, next) => {
      qc.setQueryData(queryKeys.isFollowing(user!.id, profile.id), !next)
      toast.error(errorMessage(e))
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: queryKeys.profileStats(profile.id) })
      qc.invalidateQueries({ queryKey: queryKeys.recipes.feed(user!.id) })
    },
  })

  const isFollowingNow = following.data ?? false
  const joined = new Date(profile.created_at).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })
  const website = profile.website?.replace(/^https?:\/\//, '').replace(/\/$/, '')

  return (
    <div>
      <section className="border-b border-cream-200 bg-gradient-to-b from-sage-100/70 to-cream-100">
        <div className="container-page flex flex-col gap-8 py-12 md:flex-row md:items-end md:justify-between">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-end">
            <Avatar src={profile.avatar_url} name={profile.display_name} size="xl" className="shadow-card ring-4" />
            <div className="animate-fade-up">
              <h1 className="font-display text-4xl text-charcoal sm:text-5xl">{profile.display_name}</h1>
              <p className="mt-1 text-stone-warm">@{profile.username}</p>
              {profile.bio && <p className="mt-4 max-w-xl text-pretty leading-relaxed text-charcoal-soft">{profile.bio}</p>}
              <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-sm text-stone-warm">
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-4 w-4" /> {profile.location}
                  </span>
                )}
                {website && (
                  <a href={profile.website!} target="_blank" rel="noopener noreferrer nofollow" className="inline-flex items-center gap-1.5 text-forest-700 hover:underline">
                    <Globe className="h-4 w-4" /> {website}
                  </a>
                )}
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays className="h-4 w-4" /> Cooking on Savour since {joined}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-5 md:items-end">
            <dl className="flex gap-8">
              <Stat label="Recipes" value={stats.data?.recipes} />
              <Stat label="Followers" value={stats.data?.followers} />
              <Stat label="Following" value={stats.data?.following} />
            </dl>
            {isMe ? (
              <ButtonLink to="/settings" variant="outline" icon={<Settings className="h-4 w-4" />}>
                Edit profile
              </ButtonLink>
            ) : (
              <Button
                variant={isFollowingNow ? 'outline' : 'primary'}
                icon={isFollowingNow ? <UserCheck className="h-4 w-4" /> : <UserPlus className="h-4 w-4" />}
                onClick={() => requireAuth(`Sign in to follow ${profile.display_name}.`) && follow.mutate(!isFollowingNow)}
                disabled={follow.isPending}
              >
                {isFollowingNow ? 'Following' : 'Follow'}
              </Button>
            )}
          </div>
        </div>
      </section>

      <section className="container-page pt-12">
        <h2 className="font-display text-3xl text-charcoal">{isMe ? 'Your published recipes' : `Recipes by ${profile.display_name.split(' ')[0]}`}</h2>
        <div className="mt-8">
          {recipes.isError ? (
            <ErrorState onRetry={() => recipes.refetch()} />
          ) : !recipes.isLoading && !recipes.data?.length ? (
            <EmptyState
              icon={<NotebookPen className="h-6 w-6" />}
              title={isMe ? 'Nothing published yet.' : 'No recipes yet.'}
              description={
                isMe ? (
                  <>
                    Share your first recipe, or finish one of your <Link to="/my-recipes" className="font-semibold text-forest-700 underline">drafts</Link>.
                  </>
                ) : (
                  `${profile.display_name} hasn't shared a recipe yet. Follow them to see it when they do.`
                )
              }
              action={isMe ? <ButtonLink to="/create">Share something delicious</ButtonLink> : undefined}
            />
          ) : (
            <RecipeGrid recipes={recipes.data} loading={recipes.isLoading} showAuthor={false} />
          )}
        </div>
      </section>
    </div>
  )
}

function Stat({ label, value }: { label: string; value?: number }) {
  return (
    <div className="text-center md:text-right">
      <dd className="font-display text-3xl text-charcoal tabular-nums">{value == null ? '–' : formatCount(value)}</dd>
      <dt className="text-sm text-stone-warm">{label}</dt>
    </div>
  )
}
