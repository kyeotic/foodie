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
  SerialType,
  TableName extends TableNames,
  Table extends Database['public']['Tables'][TableName],
  TableRow extends Table['Row'],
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
    this.assertSingle(rows)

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
    this.assertSingle(rows)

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

  protected abstract fromDb(row: TableRow): Type
  protected abstract toDataJson(item: Type): Json

  assertSingle(data: TableRow[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}
