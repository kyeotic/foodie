import { makeKey, listAllValues, batchGet, kvCreate, kvUpdate, kvPut } from '../util/kv'
import { Team, TeamMember } from './types'
import UserStore from '../users/userStore'

export default class TeamStore {
  constructor(
    private readonly kv: KVNamespace,
    private readonly users: UserStore,
  ) {}

  async getAll(): Promise<Team[]> {
    return await listAllValues<Team>(this.kv, 'TEAMS:')
  }

  async get(teamId: string): Promise<Team | null> {
    return await this.kv.get<Team>(makeKey('TEAMS', teamId), 'json')
  }

  async getByUser(userId: string): Promise<Team[]> {
    const memberships = await listAllValues<TeamMember>(this.kv, makeKey('USER_TEAMS', userId) + ':')
    const teams = await batchGet<Team>(
      this.kv,
      memberships.map((m) => makeKey('TEAMS', m.teamId)),
    )
    return teams
  }

  async create(team: Team): Promise<Team> {
    return await kvCreate(this.kv, makeKey('TEAMS', team.id), team)
  }

  async update(team: Team): Promise<Team> {
    return await kvUpdate(this.kv, makeKey('TEAMS', team.id), team)
  }

  async getMembers(teamId: string): Promise<TeamMember[]> {
    return await listAllValues<TeamMember>(this.kv, makeKey('TEAM_MEMBERS', teamId) + ':')
  }

  async addMember(member: TeamMember): Promise<void> {
    const key = makeKey('TEAM_MEMBERS', member.teamId, member.userId)
    const existing = await this.kv.get(key)
    if (existing !== null) throw new Error('Member already exists in team')

    await kvPut(this.kv, key, member)
    await kvPut(this.kv, makeKey('USER_TEAMS', member.userId, member.teamId), member)
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    await this.kv.delete(makeKey('TEAM_MEMBERS', teamId, userId))
    await this.kv.delete(makeKey('USER_TEAMS', userId, teamId))
  }

  async isUserInTeam(userId: string, teamId: string): Promise<boolean> {
    const membership = await this.kv.get(makeKey('TEAM_MEMBERS', teamId, userId))
    return membership !== null
  }

  async delete(teamId: string): Promise<void> {
    const members = await this.getMembers(teamId)

    await this.kv.delete(makeKey('TEAMS', teamId))

    for (const member of members) {
      await this.kv.delete(makeKey('USER_TEAMS', member.userId, teamId))
      await this.kv.delete(makeKey('TEAM_MEMBERS', teamId, member.userId))
    }
  }
}
