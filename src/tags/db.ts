import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { type Tag } from './tag'

type TagTable = Database['public']['Tables']['tags']
type TagRow = TagTable['Row']

const PAGE_SIZE = 20
const TABLE = 'tags'

export class TagDb {
  private userId: string
  constructor(
    private supabase: AppSupabaseClient,
    private auth: AuthSession,
  ) {
    this.userId = auth.user.id
  }

  async getPage({ page = 0 }: { page?: number } = {}): Promise<Tag[]> {
    let query = this.supabase.from(TABLE).select()

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(PAGE_SIZE * page, PAGE_SIZE * page + (PAGE_SIZE - 1))

    if (error) throw error

    return data.map(this.fromDb)
  }

  async get(id: string): Promise<Tag> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .select()
      .eq('id', id)

    if (error) throw error
    this.assertSingle(data)

    return this.fromDb(data[0])
  }

  async create(tag: Tag): Promise<Tag> {
    const { data, error } = await this.supabase
      .from(TABLE)
      .insert({
        user_id: this.userId,
        data: tag as unknown as Json,
      })
      .select()

    if (error) throw error
    this.assertSingle(data)

    tag.id = data[0].id

    await this.update(tag)

    return tag
  }

  async update(tag: Tag): Promise<void> {
    const { error } = await this.supabase
      .from(TABLE)
      .update({
        data: tag as unknown as Json,
      })
      .eq('id', tag.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(TABLE).delete().eq('id', id)

    console.log('delete result', props)

    if (props.error) throw props.error
  }

  private fromDb(row: TagRow): Tag {
    return { id: row.id, ...(row.data as any) }
  }

  assertSingle(data: TagRow[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}
