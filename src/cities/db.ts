import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { deserialize, serialize, type City } from './city'

type CityTable = Database['public']['Tables']['cities']
type CityRow = CityTable['Row']

const PAGE_SIZE = 20
const TABLE = 'cities'

export class CityDb {
  private userId: string
  constructor(
    private supabase: AppSupabaseClient,
    private auth: AuthSession,
  ) {
    this.userId = auth.user.id
  }

  async getPage({ page = 0 }: { page?: number } = {}): Promise<City[]> {
    let query = this.supabase.from(TABLE).select()

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(PAGE_SIZE * page, PAGE_SIZE * page + (PAGE_SIZE - 1))

    if (error) throw error

    return data.map(this.fromDb)
  }

  async get(id: string): Promise<City> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select()
      .eq('id', id)

    if (error) throw error
    this.assertSingle(data)

    return this.fromDb(data[0])
  }

  async create(city: City): Promise<City> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert({
        user_id: this.userId,
        data: serialize(city) as unknown as Json,
      })
      .select()

    if (error) throw error
    this.assertSingle(data)

    city.id = data[0].id

    await this.update(city)

    return city
  }

  async update(city: City): Promise<void> {
    const { error } = await this.supabase
      .from(TABLE)
      .update({
        data: serialize(city) as unknown as Json,
      })
      .eq('id', city.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(TABLE).delete().eq('id', id)

    console.log('delete result', props)

    if (props.error) throw props.error
  }

  private fromDb(row: CityRow): City {
    return deserialize({ id: row.id, ...(row.data as any) })
  }

  assertSingle(data: CityRow[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}
