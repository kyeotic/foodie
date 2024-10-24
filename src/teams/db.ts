import { AuthSession } from '@supabase/supabase-js'

import { type AppSupabaseClient } from '../auth/supabase'
import { Database, Json } from '../db/schema'
import { SerializableTeam, type Team, type TeamMember, init } from './team'
import { da } from 'date-fns/locale'

const PAGE_SIZE = 100
const TEAMS = 'teams'
const TEAM_MEMBERS = 'team_members'

type TeamTable = Database['public']['Tables'][typeof TEAMS]
type TeamTableRow = TeamTable['Row'] & {
  users?: {
    username: string
  }
}

type TeamMemberRow = {
  team_id: string
  user_id: string
  teams: {
    name: string
  } | null
  users: {
    username: string | null
  } | null
}

export class TeamDb {
  protected supabase: AppSupabaseClient
  protected auth: AuthSession
  readonly userId: string

  constructor(config: { supabase: AppSupabaseClient; auth: AuthSession }) {
    this.supabase = config.supabase
    this.auth = config.auth
    this.userId = config.auth.user.id
  }

  async getTeams(): Promise<Team[]> {
    const { data, error } = await this.supabase.from(TEAMS).select(`
      id,
      owner_id,
      data,
      users!teams_owner_id_fkey (username)
    `)

    if (error) throw error
    const rows = data as unknown as TeamTableRow[]

    return rows.map(this.fromDbTeam)
  }

  async create(team: Team): Promise<Team> {
    const { data, error } = await this.supabase
      .from(TEAMS)
      .insert({
        id: team.id,
        name: team.name,
        owner_id: team.ownerId,
        data: this.toDataJsonTeam(team),
      })
      .select()

    if (error) throw error
    const rows = data as unknown as TeamTableRow[]
    this.assertSingle(rows)

    return this.fromDbTeam(rows[0])
  }

  async update(team: Team): Promise<void> {
    const { error } = await this.supabase
      .from(TEAMS)
      .update({
        owner_id: team.ownerId,
        name: team.name,
        data: this.toDataJsonTeam(team),
      })
      .eq('id', team.id)

    if (error) throw error
  }

  async delete(id: string): Promise<void> {
    const props = await this.supabase.from(TEAMS).delete().eq('id', id)

    if (props.error) throw props.error
  }

  async getMembers(teamId: string): Promise<TeamMember[]> {
    const { data, error } = await this.supabase
      .from(TEAM_MEMBERS)
      .select(
        `
        team_id,
        user_id,
        teams (name),
        users (username)
      `,
      )
      .eq('team_id', teamId)

    if (error) throw error
    const rows = data as unknown as TeamMemberRow[]

    return rows.map(this.fromDbTeamMember)
  }

  async addMember(teamId: string, username: string): Promise<void> {
    const { data: lookup, error: lookError } = await this.supabase.rpc(
      'lookup_user_id',
      {
        username,
      },
    )
    if (lookError) throw lookError
    console.log(lookup)
    const { data, error } = await this.supabase.from(TEAM_MEMBERS).insert({
      team_id: teamId,
      user_id: lookup!,
    })
    if (error) throw error
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    const { data, error } = await this.supabase
      .from(TEAM_MEMBERS)
      .delete()
      .or(`and(team_id.eq.${teamId},user_id.eq.${userId})`)

    if (error) throw error

    console.log('rem', data, error, teamId, userId)
  }

  fromDbTeam(row: TeamTableRow): Team {
    return deserializeTeam(row)
  }

  toDataJsonTeam(team: Team): Json {
    return serializeTeam(team) as unknown as Json
  }

  fromDbTeamMember(row: TeamMemberRow): TeamMember {
    return {
      teamId: row.team_id,
      userId: row.user_id,
      username: row.users?.username!,
      teamName: row.teams?.name!,
    }
  }

  assertSingle(data: any[], type = 'Select') {
    if (data.length !== 1) {
      console.error(`${type} bad result`, data)
      throw new Error(`Period ${type} failed`)
    }
  }
}

export function serializeTeam(team: Team): SerializableTeam {
  return {
    id: team.id,
    name: team.name,
    ownerId: team.ownerId,
  }
}

export function deserializeTeam(row: TeamTableRow): Team {
  return {
    ...(row.data as any),
    ownerUsername: row.users?.username,
  }
}
