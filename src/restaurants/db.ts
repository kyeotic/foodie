import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import {
  deserialize,
  serialize,
  type Restaurant,
  type SerializableRestaurant,
} from './restaurant'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'restaurants'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export class RestaurantDb extends BaseDb<
  Restaurant,
  SerializableRestaurant,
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

  async create(restaurant: Restaurant): Promise<Restaurant> {
    return this.createRow({
      id: restaurant.id,
      name: restaurant.name,
      team_id: restaurant.teamId,
      city_id: restaurant.cityId,
      data: restaurant as unknown as Json,
    })
  }

  protected fromDb(row: TableRow): Restaurant {
    return deserialize({ id: row.id, ...(row.data as any) })
  }

  protected toDataJson(item: Restaurant): Json {
    return serialize(item) as unknown as Json
  }
}
