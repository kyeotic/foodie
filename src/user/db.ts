import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'users'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export interface User {
  id: string
  email?: string
  username?: string
  defaultTeamId?: string
  defaultCityId?: string
}

export class UserDb {
  protected supabase: AppSupabaseClient
  protected auth: AuthSession
  readonly userId: string

  constructor(config: { supabase: AppSupabaseClient; auth: AuthSession }) {
    this.supabase = config.supabase
    this.auth = config.auth
    this.userId = config.auth.user.id
  }

  async getSelf(): Promise<User> {
    const props = await this.supabase.from(TABLE).select().eq('id', this.userId)

    if (error) throw error

    const rows = data as unknown as TableRow[]
    assertSingle(rows)

    return this.fromDb(rows[0])
  }

  fromDb(row: TableRow): User {
    return {
      id: row.id,
      email: row.email,
      username: row.username,
      defaultTeamId: row.default_team_id,
      defaultCityId: row.default_city_id,
    }
  }
}
