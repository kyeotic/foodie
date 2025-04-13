import {
  createResource,
  createSignal,
  Resource,
  Signal,
  type ResourceReturn,
} from 'solid-js'

import { init, Team, TeamMember } from './team'
import { withRollback } from '../util/functions'
import { TrpcAppClient } from '../data/trpc'
import { SignalStore } from '../data/signalStore'
import { keyBy, values } from 'lodash'
import UserStore from '../user/store'
import { produce } from 'solid-js/store'

export type TeamWithMembers = Team & {
  members: TeamMember[]
}

interface TeamSignalStore {
  teams: Record<string, Team>
  isLoading: boolean
  selectedTeam: ResourceReturn<TeamWithMembers | null>
}

export class TeamStore extends SignalStore<TeamSignalStore> {
  private selectedTeamId: Signal<string>

  constructor(
    private trpc: TrpcAppClient,
    private users: UserStore,
    init?: Promise<Team[]>,
  ) {
    const selectedTeam = createSignal('')

    super({
      teams: {},
      isLoading: false,
      selectedTeam: createResource(null, (teamId: string | null) =>
        teamId ? this.getTeamMembers(teamId) : null,
      ),
    } as TeamSignalStore)
    this.selectedTeamId = selectedTeam

    const _init = init
      ? init.then((teams) => {
          this.setStore('teams', keyBy(teams, 'id'))
        })
      : this.loadTeams()

    _init
      .then(() => {
        if (this.selectedTeamId[0]()) {
          const [, { refetch }] = this.store.selectedTeam
          refetch()
        }
      })
      .catch(() => console.error('team store init failed'))
  }

  async loadTeams(): Promise<void> {
    // this.setStore('isLoading', true)
    // let pageIndex = 0
    // try {
    //   const page = await this.db.getTeams()
    //   batch(() => {
    //     this.setStore('isLoading', false)
    //     page.forEach((c) => this.store.teams.set(c.id, c))
    //   })
    // } catch (e: any) {
    //   this.setStore('isLoading', false)
    //   console.error('team page failed', pageIndex, e)
    // }
  }

  async setTeam(teamId: string): Promise<void> {
    if (teamId === this.selectedTeamId[0]()) return
    const [, { mutate }] = this.store.selectedTeam
    // Clear the current team to ensure it isn't shown as the new team
    mutate(null)

    // Then refetch
    this.selectedTeamId[1](teamId)
  }

  async getTeamMembers(teamId: string): Promise<TeamWithMembers | null> {
    if (!teamId || this.teams.length === 0) {
      return null
    }
    const team = this.store.teams[teamId]
    if (!team) throw new Error('Team not found')

    const members = await this.trpc.teams.getMembers.query({ teamId })
    return {
      ...team,
      members,
    }
  }

  async addMember(teamId: string, username: string) {
    await this.trpc.teams.addMember.mutate({ teamId, username })
    this.refetchSelected()
  }

  async removeMember(teamId: string, userId: string) {
    await this.trpc.teams.removeMember.mutate({ teamId, userId })
    this.refetchSelected()
  }

  private refetchSelected() {
    const [, { refetch }] = this.store.selectedTeam
    refetch()
  }

  get selectedTeam(): Resource<TeamWithMembers | null> {
    return this.store.selectedTeam[0]
  }

  get teams() {
    return values(this.store.teams)
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(teamId: string): Team | null {
    return this.store.teams[teamId] ?? null
  }

  getByName(name: string): Team | null {
    return (
      this.teams.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  create(name: string): Team {
    const team = init({
      name,
      ownerId: this.users.self!.id,
    })

    withRollback(
      async () => {
        this.setStore('teams', team.id, team)
        await this.trpc.teams.create.mutate({ team })
      },
      async () => {
        this.setStore(
          produce((store) => {
            delete store.teams[team.id]
          }),
        )
      },
    )

    return team
  }

  async update(team: Team): Promise<void> {
    const current = this.store.teams[team.id]
    if (!current) {
      throw Error('team not found, cannot update')
    }
    3

    withRollback(
      async () => {
        this.setStore('teams', team.id, team)
        await this.trpc.teams.update.mutate(team)
      },
      async () => {
        this.setStore('teams', team.id, current)
      },
    )
  }

  async delete(teamId: string): Promise<void> {
    const current = this.store.teams[teamId]
    if (!current) {
      throw Error('team not found, cannot update')
    }

    withRollback(
      async () => {
        this.setStore(
          produce((store) => {
            delete store.teams[teamId]
          }),
        )
        await this.trpc.teams.delete.mutate({ teamId })
      },
      async () => {
        this.setStore('teams', teamId, current)
      },
    )
  }
}
