import { supabase } from './supabase'

export interface Club {
  id: string
  name: string
  category: string
  short_description: string
  description: string
  archived_at: string | null
  member_count: number
  is_member: boolean
  is_leader: boolean
}

export interface Announcement {
  id: string
  title: string
  body: string
  created_at: string
  updated_at: string
  author_id: string | null
  profiles: { display_name: string } | null
}

export interface Person { user_id: string; display_name: string; is_leader?: boolean }

/** Errors we raise ourselves in SQL (code P0001) are safe and readable; anything else gets a generic message. */
export function errorMessage(e: unknown, fallback: string): string {
  const err = e as { code?: string; message?: string } | null
  return err?.code === 'P0001' && err.message ? err.message : fallback
}

export async function listClubs(): Promise<Club[]> {
  const { data, error } = await supabase.rpc('list_clubs')
  if (error) throw error
  return (data ?? []) as Club[]
}

/** Pure helper (unit tested): search by name, filter by category, optionally include archived. */
export function filterClubs(clubs: Club[], search: string, category: string, showArchived: boolean): Club[] {
  const q = search.trim().toLowerCase()
  return clubs.filter(
    (c) =>
      (showArchived || !c.archived_at) &&
      (!category || c.category === category) &&
      (!q || c.name.toLowerCase().includes(q)),
  )
}

async function rpc(name: string, args: Record<string, unknown>) {
  const { error } = await supabase.rpc(name, args)
  if (error) throw error
}
export const joinClub = (clubId: string) => rpc('join_club', { p_club: clubId })
export const leaveClub = (clubId: string) => rpc('leave_club', { p_club: clubId })
export const removeMember = (clubId: string, userId: string) =>
  rpc('remove_club_member', { p_club: clubId, p_user: userId })
export const updateDescription = (clubId: string, short: string, description: string) =>
  rpc('update_club_description', { p_club: clubId, p_short: short, p_description: description })

export async function fetchLeaders(clubId: string): Promise<Person[]> {
  const { data, error } = await supabase
    .from('club_leaders')
    .select('user_id, profiles(display_name)')
    .eq('club_id', clubId)
  if (error) throw error
  return (data ?? []).map((r: any) => ({ user_id: r.user_id, display_name: r.profiles?.display_name ?? 'Student' }))
}

/** Allowed for leaders of this club (and admins) only; RLS returns just your own row for everyone else. */
export async function fetchMembers(clubId: string): Promise<Person[]> {
  const [m, l] = await Promise.all([
    supabase.from('club_memberships').select('user_id, profiles(display_name)').eq('club_id', clubId),
    supabase.from('club_leaders').select('user_id').eq('club_id', clubId),
  ])
  if (m.error) throw m.error
  if (l.error) throw l.error
  const leaders = new Set((l.data ?? []).map((r) => r.user_id as string))
  return (m.data ?? []).map((r: any) => ({
    user_id: r.user_id,
    display_name: r.profiles?.display_name ?? 'Student',
    is_leader: leaders.has(r.user_id),
  }))
}

export async function fetchAnnouncements(clubId: string): Promise<Announcement[]> {
  const { data, error } = await supabase
    .from('club_announcements')
    .select('id, title, body, created_at, updated_at, author_id, profiles(display_name)')
    .eq('club_id', clubId)
    .order('created_at', { ascending: false })
  if (error) throw error
  return (data ?? []) as unknown as Announcement[]
}

export async function createAnnouncement(clubId: string, title: string, body: string) {
  const { error } = await supabase.from('club_announcements').insert({ club_id: clubId, title, body })
  if (error) throw error
}

export async function updateAnnouncement(id: string, title: string, body: string) {
  const { data, error } = await supabase.from('club_announcements').update({ title, body }).eq('id', id).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new Error('not allowed')
}

export async function deleteAnnouncement(id: string) {
  const { data, error } = await supabase.from('club_announcements').delete().eq('id', id).select('id')
  if (error) throw error
  if (!data || data.length === 0) throw new Error('not allowed')
}

