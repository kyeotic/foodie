import {
  listAllValues,
  makeSet,
  batchGet,
  create,
  update,
} from '@kyeotic/server/kv'
import { Team, TeamMember } from './types.ts'
import UserStore from '../users/userStore.ts'
import { User } from '../users/types.ts'

const TEAMS = makeSet('TEAMS')
const TEAM_MEMBERS = makeSet('TEAM_MEMBERS')
const USER_TEAMS = makeSet('USER_TEAMS')

export default class TeamStore {
  constructor(
    private readonly kv: Deno.Kv,
    private readonly users: UserStore,
  ) {}

  async getAll(): Promise<Team[]> {
    return await listAllValues(this.kv, TEAMS())
  }

  async get(teamId: string): Promise<Team | null> {
    return (await this.kv.get<Team>(TEAMS(teamId)))?.value
  }

  async getByUser(userId: string): Promise<Team[]> {
    const memberships = await listAllValues<TeamMember>(
      this.kv,
      USER_TEAMS(userId),
    )
    const teams = await batchGet<Team>(
      this.kv,
      memberships.map((m) => TEAMS(m.teamId)),
    )
    return teams
  }

  async create(team: Team): Promise<Team> {
    return await create(this.kv, TEAMS(team.id), team)
  }

  async update(team: Team): Promise<Team> {
    return await update(this.kv, TEAMS(team.id), team)
  }

  async getMembers(teamId: string): Promise<TeamMember[]> {
    const members = await listAllValues<TeamMember>(
      this.kv,
      TEAM_MEMBERS(teamId),
    )
    // const users = await this.users.batchGet(members.map((m) => m.userId))
    // return users
    return members
  }

  async addMember(member: TeamMember): Promise<void> {
    const key = TEAM_MEMBERS(member.teamId, member.userId)
    const existing = await this.kv.get(key)

    if (existing?.versionstamp) {
      throw new Error('Member already exists in team')
    }

    const txn = this.kv
      .atomic()
      .check(existing)
      .set(key, member)
      .set(USER_TEAMS(member.userId, member.teamId), member)

    await txn.commit()
  }

  async removeMember(teamId: string, userId: string): Promise<void> {
    await this.kv
      .atomic()
      .delete(TEAM_MEMBERS(teamId, userId))
      .delete(USER_TEAMS(userId, teamId))
      .commit()
  }

  async isUserInTeam(userId: string, teamId: string): Promise<boolean> {
    const membership = await this.kv.get(TEAM_MEMBERS(teamId, userId))
    return !!membership?.value
  }

  async delete(teamId: string): Promise<void> {
    const userMembers = await listAllValues<TeamMember>(
      this.kv,
      TEAM_MEMBERS(teamId),
    )
    const teamMembers = await listAllValues<TeamMember>(
      this.kv,
      TEAM_MEMBERS(teamId),
    )

    const txn = this.kv.atomic().delete(TEAMS(teamId))

    for (const member of userMembers) {
      txn.delete(USER_TEAMS(member.userId, teamId))
    }

    for (const member of teamMembers) {
      txn.delete(TEAM_MEMBERS(member.teamId, member.userId))
    }

    await txn.commit()
  }
}
