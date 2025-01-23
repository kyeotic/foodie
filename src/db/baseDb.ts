import { AuthSession } from '@supabase/supabase-js'
import { AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from './schema'

type TableNames = keyof Database['public']['Tables']

const DEFAULT_PAGE_SIZE = 50

// type Table<TableName extends TableNames> =
//   Database['public']['Tables'][TableName]
// type TableRow<Table> = Table['Row']

export abstract class BaseDb<
  Type extends { id: string },
  TableName extends TableNames,
  Table extends Database['public']['Tables'][TableName],
  TableRow extends Table['Row'] & { id: string; data: Json },
> {
  protected supabase: AppSupabaseClient
  protected auth: AuthSession
  protected userId: string
  protected table: TableNames
  protected pageSize: number

  constructor(config: {
    supabase: AppSupabaseClient
    auth: AuthSession
    table: TableNames
    pageSize?: number
  }) {
    this.supabase = config.supabase
    this.auth = config.auth
    this.userId = config.auth.user.id
    this.table = config.table
    this.pageSize = config.pageSize ?? DEFAULT_PAGE_SIZE
  }

  async getPage(page: number): Promise<Type[]> {
    let query = this.supabase.from(this.table).select()

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(this.pageSize * page, this.pageSize * page + (this.pageSize - 1))

    if (error) throw error
    const rows = data as unknown as TableRow[]

    return rows.map(this.fromDb)
  }

  async get(id: string): Promise<Type> {
    const { data, error } = await this.supabase
      .from(this.table)
      .select()
      .eq('id', id)

    if (error) throw error

    const rows = data as unknown as TableRow[]
    assertSingle(rows)

    return this.fromDb(rows[0])
  }

  protected async createRow(
    row: Partial<TableRow> & { id: string },
  ): Promise<Type> {
    const { data, error } = await this.supabase
      .from(this.table)
      .insert(row as any)
      .select()

    if (error) throw error
    const rows = data as unknown as TableRow[]
    assertSingle(rows)

    return this.fromDb(rows[0])
  }

  async update(item: Type): Promise<void> {
    const { error } = await this.supabase
      .from(this.table)
      .update({
        data: this.toDataJson(item),
      })
      .eq('id', item.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(this.table).delete().eq('id', id)

    if (props.error) throw props.error
  }

  protected fromDb(row: TableRow): Type {
    return { id: row.id, ...(row.data as any) }
  }

  protected toDataJson(item: Type): Json {
    return toDataJson(item)
  }
}

export function assertSingle<T>(data: T[], type = 'Select') {
  if (data.length !== 1) {
    console.error(`${type} bad result`, data)
    throw new Error(`Period ${type} failed`)
  }
}

export function toDataJson(item: any): Json {
  return { ...item } as unknown as Json
}
