import { formatBaghdad } from '../src/lib/time'
import { profileSchema, registerSchema } from '../src/lib/schemas'

describe('Asia/Baghdad display', () => {
  it('shows 12:00 UTC as 15:00 and labels the timezone', () => {
    const s = formatBaghdad('2026-12-01T12:00:00Z')
    expect(s).toContain('15:00')
    expect(s).toContain('Asia/Baghdad')
  })
})

describe('validation schemas', () => {
  it('rejects short passwords and bad emails', () => {
    const r = registerSchema.safeParse({ displayName: 'A', email: 'nope', password: 'short' })
    expect(r.success).toBe(false)
  })
  it('rejects overlong bio and out-of-range year', () => {
    const base = { displayName: 'A', departmentId: null, interestIds: [], courseIds: [] }
    expect(profileSchema.safeParse({ ...base, yearOfStudy: 9, bio: '' }).success).toBe(false)
    expect(profileSchema.safeParse({ ...base, yearOfStudy: 2, bio: 'x'.repeat(301) }).success).toBe(false)
    expect(profileSchema.safeParse({ ...base, yearOfStudy: 2, bio: 'ok' }).success).toBe(true)
  })
})
