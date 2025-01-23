import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { type City } from './city'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'cities'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export class CityDb extends BaseDb<City, TableName, Table, TableRow> {
  constructor(config: {
    supabase: AppSupabaseClient
    auth: AuthSession
    pageSize?: number
  }) {
    super({
      pageSize: PAGE_SIZE,
      ...config,
      table: TABLE,
    })
  }

  async create(city: City): Promise<City> {
    return this.createRow({
      id: city.id,
      team_id: city.teamId,
      data: city as unknown as Json,
    })
  }
}
