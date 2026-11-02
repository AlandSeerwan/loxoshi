// Live RLS tests against the HOSTED Supabase project. They run ONLY when .env.local has:
//   VITE_SUPABASE_URL, VITE_SUPABASE_PUBLISHABLE_KEY, SUPABASE_SERVICE_ROLE_KEY, TEST_USER_PASSWORD
// and migration 0001 has been applied. Otherwise they are SKIPPED (not passed).
// The service-role key is used only to create/delete synthetic users (@example.test).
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

  it('lets a user edit their own permitted fields', async () => {
    const { data, error } = await a.from('profiles')
      .update({ display_name: 'Renamed A', year_of_study: 2 }).eq('id', aId).select()
    expect(error).toBeNull()
    expect(data).toHaveLength(1)
  })

  it("rejects editing another user's profile (0 rows changed)", async () => {
    const { data } = await a.from('profiles').update({ display_name: 'hacked' }).eq('id', bId).select()
    expect(data ?? []).toHaveLength(0)
    const { data: row } = await b.from('profiles').select('display_name').eq('id', bId).single()
    expect(row?.display_name).toBe('Test b')
  })

  it('can read basic fields of other profiles (needed from migration 0002 on) but never an email', async () => {
    const { data } = await a.from('profiles').select('*').eq('id', bId).single()
    expect(data?.display_name).toBe('Test b')
    expect(Object.keys(data!)).not.toContain('email')
  })

  it('cannot change protected columns (id, created_at)', async () => {
    const r1 = await a.from('profiles').update({ id: bId }).eq('id', aId)
    expect(r1.error).not.toBeNull()
    const r2 = await a.from('profiles').update({ created_at: '2000-01-01' }).eq('id', aId)
    expect(r2.error).not.toBeNull()
  })

  it('cannot insert or delete profile rows directly', async () => {
    const ins = await a.from('profiles').insert({ id: crypto.randomUUID(), display_name: 'x' })
    expect(ins.error).not.toBeNull()
    await a.from('profiles').delete().eq('id', aId)
    const { data } = await a.from('profiles').select('id').eq('id', aId)
    expect(data).toHaveLength(1)
  })

  it('rejects invalid values (database constraints)', async () => {
    const r1 = await a.from('profiles').update({ year_of_study: 99 }).eq('id', aId)
    expect(r1.error).not.toBeNull()
    const r2 = await a.from('profiles').update({ display_name: '   ' }).eq('id', aId)
    expect(r2.error).not.toBeNull()
  })

  it('has no email or role column in profile data', async () => {
    const { data } = await a.from('profiles').select('*').eq('id', aId).single()
    expect(Object.keys(data!)).not.toContain('email')
    expect(Object.keys(data!)).not.toContain('role')
  })

  it('denies anonymous access to profiles and departments', async () => {
    const anonClient = createClient(url!, anon!, { auth: { persistSession: false } })
    for (const t of ['profiles', 'departments']) {
      const { data, error } = await anonClient.from(t).select('*')
      expect(error !== null || (data ?? []).length === 0).toBe(true)
    }
  })

  it('does not allow clients to edit departments', async () => {
    await a.from('departments').insert({ name: 'Hacked dept' })
    const { data } = await admin.from('departments').select('id').eq('name', 'Hacked dept')
    expect(data ?? []).toHaveLength(0)
  })
})
