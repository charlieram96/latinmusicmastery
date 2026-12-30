import { beforeEach, describe, expect, it, vi } from 'vitest'
import { getUser, getUsers, getUserStats } from '../admin'

const mocks = vi.hoisted(() => ({
  currentUser: vi.fn(),
  ownProfile: vi.fn(),
  reader: vi.fn(),
}))

vi.mock('@/lib/supabase/server', () => ({
  createClient: async () => ({
    auth: { getUser: mocks.currentUser },
    from: () => ({
      select() { return this },
      eq() { return this },
      single: mocks.ownProfile,
    }),
  }),
}))
vi.mock('@/lib/supabase/admin', () => ({ getSupabaseAdmin: mocks.reader }))

describe('Solfeo subscriber directory', () => {
  beforeEach(() => {
    vi.resetAllMocks()
    mocks.currentUser.mockResolvedValue({ data: { user: { id: 'viewer' } } })
  })

  it.each([null, { is_admin: false }])('denies all directory reads with profile %j', async profile => {
    mocks.ownProfile.mockResolvedValue({ data: profile })
    await expect(getUsers()).rejects.toThrow('Administrator required')
    await expect(getUserStats()).rejects.toThrow('Administrator required')
    await expect(getUser('another-user')).rejects.toThrow('Administrator required')
    expect(mocks.reader).not.toHaveBeenCalled()
  })

  it('denies a signed-out request before reading a profile', async () => {
    mocks.currentUser.mockResolvedValue({ data: { user: null } })
    await expect(getUser('another-user')).rejects.toThrow('Administrator required')
    expect(mocks.ownProfile).not.toHaveBeenCalled()
    expect(mocks.reader).not.toHaveBeenCalled()
  })

  it('reads another user and their history only after checking admin access', async () => {
    mocks.ownProfile.mockResolvedValue({ data: { is_admin: true } })
    const data = { id: 'student', solfeo_subscription_history: [{ status: 'active' }] }
    const query = {
      select: vi.fn().mockReturnThis(),
      eq: vi.fn().mockReturnThis(),
      order: vi.fn().mockReturnThis(),
      limit: vi.fn().mockReturnThis(),
      single: async () => ({ data }),
    }
    mocks.reader.mockReturnValue({ from: () => query })
    await expect(getUser('student')).resolves.toEqual(data)
    expect(mocks.ownProfile).toHaveBeenCalledBefore(mocks.reader)
    expect(query.eq).toHaveBeenCalledWith('id', 'student')
    expect(query.select).toHaveBeenCalledWith(expect.stringContaining('solfeo_subscription_history'))
    expect(query.limit).toHaveBeenCalledWith(12, { referencedTable: 'solfeo_subscription_history' })
  })
})
