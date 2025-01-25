import {
  Accessor,
  batch,
  createResource,
  createSignal,
  Resource,
  Signal,
  type ResourceReturn,
} from 'solid-js'
import { createStore, Store, type SetStoreFunction } from 'solid-js/store'

import { ReactiveMap } from '@solid-primitives/map'
import { TeamDb } from './db'
import { init, Team, TeamMember } from './team'
import { withRollback } from '../db/store'

export type TeamWithMembers = Team & {
  members: TeamMember[]
}

interface TeamSignalStore {
  teams: ReactiveMap<string, Team>
  isLoading: boolean
  selectedTeam: ResourceReturn<TeamWithMembers | null>
}

export class TeamStore {
  private store: Store<TeamSignalStore>
  private setStore: SetStoreFunction<TeamSignalStore>
  private selectedTeamId: Signal<string>

  constructor(private db: TeamDb) {
    this.db = db

    this.selectedTeamId = createSignal('')
    const [store, setStore] = createStore({
      teams: new ReactiveMap<string, Team>(),
      isLoading: false,
      selectedTeam: createResource(
        this.selectedTeamId[0],
        this.getTeamMembers.bind(this),
      ),
    } as TeamSignalStore)

    this.store = store
    this.setStore = setStore
    this.loadTeams()
      .then(() => {
        if (this.selectedTeamId[0]()) {
          const [, { refetch }] = this.store.selectedTeam
          refetch()
        }
      })
      .catch(() => console.error('team store init failed'))
  }

  async loadTeams(): Promise<void> {
    this.setStore('isLoading', true)
    let pageIndex = 0
    try {
      const page = await this.db.getTeams()
      batch(() => {
        this.setStore('isLoading', false)
        page.forEach((c) => this.store.teams.set(c.id, c))
      })
    } catch (e: any) {
      this.setStore('isLoading', false)
      console.error('team page failed', pageIndex, e)
    }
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
    const team = this.store.teams.get(teamId)
    if (!team) throw new Error('Team not found')

    const members = await this.db.getMembers(teamId)
    return {
      ...team,
      members,
    }
  }

  async addMember(teamId: string, username: string) {
    await this.db.addMember(teamId, username)
    this.refetchSelected()
  }

  async removeMember(teamId: string, userId: string) {
    await this.db.removeMember(teamId, userId)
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
    return Array.from(this.store.teams.values()) as Team[]
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(teamId: string): Team | null {
    return this.store.teams.get(teamId) ?? null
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
      ownerId: this.db.userId,
    })

    this.store.teams.set(team.id, team)

    withRollback(
      async () => {
        const dbTeam = await this.db.create(team)
        this.store.teams.set(team.id, dbTeam)
      },
      async () => {
        this.store.teams.delete(team.id)
      },
    )

    return team
  }

  async update(team: Team): Promise<void> {
    const current = this.store.teams.get(team.id)
    if (!current) {
      throw Error('team not found, cannot update')
    }

    withRollback(
      async () => {
        this.store.teams.set(team.id, team)
        await this.db.update(team)
      },
      async () => {
        this.store.teams.set(team.id, current)
      },
    )
  }

  async delete(teamId: string): Promise<void> {
    const current = this.store.teams.get(teamId)
    if (!current) {
      throw Error('team not found, cannot update')
    }

    withRollback(
      async () => {
        this.store.teams.delete(teamId)
        await this.db.delete(teamId)
      },
      async () => {
        this.store.teams.set(teamId, current)
      },
    )
  }
}
