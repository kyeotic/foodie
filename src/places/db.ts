import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database } from '../db/schema'
import { type Place } from './place'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'places'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export class PlaceDb extends BaseDb<Place, TableName, Table, TableRow> {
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

  async create(place: Place): Promise<Place> {
    return this.createRow({
      id: place.id,
      name: place.name,
      team_id: place.teamId,
      city_id: place.cityId,
      data: this.toDataJson(place),
    })
  }
}
