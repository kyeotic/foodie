// import { User, UserDb } from './db'
import { produce, unwrap } from 'solid-js/store'
import { withRollback } from '../util/functions'
import { SignalStore } from '../data/signalStore'
import { TrpcAppClient } from '../data/trpc'
import { User, UserProfile } from './user'

interface UserSignalStore {
  self: User | null
  isLoading: boolean
}

export default class UserStore extends SignalStore<UserSignalStore> {
  constructor(
    private trpc: TrpcAppClient,
    init?: Promise<User>,
  ) {
    super({
      self: null as User | null,
      isLoading: false,
    })

    if (init) {
      this.setStore('isLoading', true)
      init.then((user) => {
        this.setStore('self', user)
      })
    } else {
      this.loadSelf().catch((e) => console.error('User store failed init'))
    }
  }

  async loadSelf(): Promise<void> {
    // UNUSED WITH INIT
    // const self = await this.trpc.users.self.query()
    // this.setStore('self', self)
  }

  get self(): User | null {
    return this.store.self
  }

  setDefaultTeam(teamId: string | null) {
    this.updateProfile({ defaultTeamId: teamId })
  }

  setDefaultCity(cityId: string | null) {
    this.updateProfile({ defaultCityId: cityId })
  }

  updateProfile(profile: Partial<UserProfile>): Promise<void> {
    const current = unwrap(this.store.self)
    if (!current) {
      throw new Error('self not loaded')
    }

    const newProfile = { ...current.profile, ...profile }

    return withRollback(
      async () => {
        this.setStore(
          produce((store) => {
            store.self = { ...current, profile: newProfile }
          }),
        )
        await this.trpc.users.updateProfile.mutate(newProfile)
      },
      async () => {
        this.setStore('self', current)
      },
    )
  }
}
