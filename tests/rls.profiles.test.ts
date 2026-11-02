// Live RLS tests. They run ONLY when these are set in .env.local:
//   VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, TEST_USER_PASSWORD
// and migration 0001 has been applied. Otherwise they are SKIPPED (not passed).
import { createClient, type SupabaseClient } from '@supabase/supabase-js'

const url = process.env.VITE_SUPABASE_URL
const anon = process.env.VITE_SUPABASE_PUBLISHABLE_KEY
const service = process.env.SUPABASE_SERVICE_ROLE_KEY
const pw = process.env.TEST_USER_PASSWORD
const live = Boolean(url && anon && service && pw)

describe.skipIf(!live)('profiles RLS (live Supabase)', () => {
  let admin: SupabaseClient
  const stamp = Date.now()
  const ids: string[] = []
  let a: SupabaseClient, b: SupabaseClient, aId: string, bId: string

  async function makeUser(tag: string) {
    const email = `rls-${tag}-${stamp}@example.test`
    const { data, error } = await admin.auth.admin.createUser({
      email, password: pw!, email_confirm: true, user_metadata: { display_name: `Test ${tag}` },
    })
    if (error) throw error
    ids.push(data.user.id)
    const client = createClient(url!, anon!, { auth: { persistSession: false } })
    const { error: e2 } = await client.auth.signInWithPassword({ email, password: pw! })
    if (e2) throw e2
    return { client, id: data.user.id }
  }

  beforeAll(async () => {
    admin = createClient(url!, service!, { auth: { persistSession: false } })
    ;({ client: a, id: aId } = await makeUser('a'))
    ;({ client: b, id: bId } = await makeUser('b'))
  })
  afterAll(async () => {
    for (const id of ids) await admin.auth.admin.deleteUser(id)
  })

  it('creates a profile automatically on signup', async () => {
    const { data } = await a.from('profiles').select('display_name').eq('id', aId).single()
    expect(data?.display_name).toBe('Test a')
  })

  it('lets a user edit their own profile', async () => {
    const { data, error } = await a.from('profiles').update({ bio: 'hello' }).eq('id', aId).select()
    expect(error).toBeNull()
    expect(data).toHaveLength(1)
  })

  it("rejects editing another user's profile (0 rows changed)", async () => {
    const { data } = await a.from('profiles').update({ bio: 'hacked' }).eq('id', bId).select()
    expect(data ?? []).toHaveLength(0)
    const { data: row } = await b.from('profiles').select('bio').eq('id', bId).single()
    expect(row?.bio).not.toBe('hacked')
  })

  it('has no email or role column in profile data', async () => {
    const { data } = await a.from('profiles').select('*').eq('id', aId).single()
    expect(Object.keys(data!)).not.toContain('email')
    expect(Object.keys(data!)).not.toContain('role')
  })

  it('prevents self-assigning admin', async () => {
    const { error } = await a.from('admins').insert({ user_id: aId })
    expect(error).not.toBeNull()
    const { data } = await a.rpc('is_admin')
    expect(data).toBe(false)
  })

  it("prevents writing another user's interests", async () => {
    const { data: ints } = await a.from('interests').select('id').limit(1)
    const { error } = await a.from('profile_interests').insert({ profile_id: bId, interest_id: ints![0].id })
    expect(error).not.toBeNull()
  })

  it('denies anonymous access to profiles', async () => {
    const anonClient = createClient(url!, anon!, { auth: { persistSession: false } })
    const { data, error } = await anonClient.from('profiles').select('id')
    expect(error !== null || (data ?? []).length === 0).toBe(true)
  })
})
