import { AuthSession } from '@supabase/supabase-js'
import { AppSupabaseClient } from '../auth/supabase'
import { serialize, deserialize } from '../tournaments/model'
import { Tournament } from '../tournaments/types'
import { Database, Json } from './schema'

type TableNames = keyof Database['public']['Tables']

const DEFAULT_PAGE_SIZE = 50

export abstract class TournamentDb<
  Type,
  SerialType,
  TableName extends TableNames,
  Table extends Database['public']['Tables'][TableName],
  TableRow extends Table['Row'],
> {
  private supabase: AppSupabaseClient
  private auth: AuthSession
  private userId: string
  private table: TableName
  private pageSize: number

  constructor(config: {
    supabase: AppSupabaseClient
    auth: AuthSession
    table: TableName
    pageSize?: number
  }) {
    this.supabase = config.supabase
    this.auth = config.auth
    this.userId = config.auth.user.id
    this.table = config.table
    this.pageSize = config.pageSize ?? DEFAULT_PAGE_SIZE
  }

  async getPage({
    page = 0,
    leagueId,
  }: { page?: number; leagueId?: string } = {}): Promise<Type[]> {
    let query = this.supabase.from(this.table).select()

    if (leagueId) query = query.eq('league_id', leagueId)
    else query = query.is('league_id', null)

    const { data, error } = await query
      .order('created_at', { ascending: false })
      .range(this.pageSize * page, this.pageSize * page + (this.pageSize - 1))

    if (error) throw error

    return data.map(this.fromDb)
  }

  async get(id: string): Promise<Type> {
    const { data, error } = await this.supabase
      .from(this.table)
      .select()
      .eq('id', id)

    if (error) throw error
    assertSingle(data)

    return this.fromDb(data[0])
  }

  async create(tournament: Tournament): Promise<Type> {
    const { data, error } = await this.supabase
      .from(this.table)
      .insert({
        user_id: this.userId,
        data: serialize(tournament) as unknown as Json,
      })
      .select()

    if (error) throw error
    assertSingle(data)

    tournament.id = data[0].id

    await this.update(tournament)

    return tournament
  }

  async update(item: Type): Promise<void> {
    const { error } = await this.supabase
      .from(this.table)
      .update({
        data: this.serialize(tournament) as unknown as Json,
      })
      .eq('id', tournament.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(this.table).delete().eq('id', id)

    console.log('delete result', props)

    if (props.error) throw props.error
  }

  abstract fromDb(row: TableRow): Type
  protected abstract serialize(model: SerialType): Type
  protected abstract deserialize(model: Type): SerialType

  assertSingle(data: TableRow[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}
