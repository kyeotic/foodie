import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { deserialize, serialize, type Restaurant } from './restaurant'

type RestaurantTable = Database['public']['Tables']['restaurants']
type RestaurantRow = RestaurantTable['Row']

const PAGE_SIZE = 20
const TABLE = 'restaurants'

export class RestaurantDb {
  private userId: string
  constructor(
    private supabase: AppSupabaseClient,
    private auth: AuthSession,
  ) {
    this.userId = auth.user.id
  }

  async getPage({ page = 0 }: { page?: number } = {}): Promise<Restaurant[]> {
    let query = this.supabase.from(TABLE).select()

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(PAGE_SIZE * page, PAGE_SIZE * page + (PAGE_SIZE - 1))

    if (error) throw error

    return data.map(this.fromDb)
  }

  async get(id: string): Promise<Restaurant> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select()
      .eq('id', id)

    if (error) throw error
    this.assertSingle(data)

    return this.fromDb(data[0])
  }

  async create(restaurant: Restaurant): Promise<Restaurant> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert({
        user_id: this.userId,
        city_id: restaurant.cityId,
        name: restaurant.name,
        data: serialize(restaurant) as unknown as Json,
      })
      .select()

    if (error) throw error
    this.assertSingle(data)

    restaurant.id = data[0].id

    await this.update(restaurant)

    return restaurant
  }

  async update(restaurant: Restaurant): Promise<void> {
    const { error } = await this.supabase
      .from(TABLE)
      .update({
        data: serialize(restaurant) as unknown as Json,
      })
      .eq('id', restaurant.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(TABLE).delete().eq('id', id)

    console.log('delete result', props)

    if (props.error) throw props.error
  }

  private fromDb(row: RestaurantRow): Restaurant {
    return deserialize({ id: row.id, ...(row.data as any) })
  }

  assertSingle(data: RestaurantRow[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}
