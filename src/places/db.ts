import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import {
  deserialize,
  serialize,
  type Place,
  type SerializablePlace,
} from './place'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'places'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export class PlaceDb extends BaseDb<
  Place,
  SerializablePlace,
  TableName,
  Table,
  TableRow
> {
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
      data: place as unknown as Json,
    })
  }

  protected fromDb(row: TableRow): Place {
    return deserialize({ id: row.id, ...(row.data as any) })
  }

  protected toDataJson(item: Place): Json {
    return serialize(item) as unknown as Json
  }
}
