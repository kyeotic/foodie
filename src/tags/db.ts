import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { type Tag } from './tag'
import { BaseDb } from '../db/baseDb'

const PAGE_SIZE = 20
const TABLE = 'tags'

type TableName = typeof TABLE
type Table = Database['public']['Tables'][TableName]
type TableRow = Table['Row']

export class TagDb extends BaseDb<Tag, Tag, TableName, Table, TableRow> {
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

  async create(tag: Tag): Promise<Tag> {
    return this.createRow({
      id: tag.id,
      user_id: this.userId,
      data: tag as unknown as Json,
    })
  }

  protected fromDb(row: TableRow): Tag {
    return row.data as unknown as Tag
  }

  protected toDataJson(item: Tag): Json {
    return item as unknown as Json
  }
}
