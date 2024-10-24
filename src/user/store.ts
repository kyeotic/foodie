import { User, UserDb } from './db'
import { createStore, SetStoreFunction, Store, unwrap } from 'solid-js/store'
import { withRollback } from '../db/store'

interface UserSignalStore {
  self: User | null
  isLoading: boolean
}

export default class UserStore {
  private store: Store<UserSignalStore>
  private setStore: SetStoreFunction<UserSignalStore>

  constructor(private db: UserDb) {
    this.db = db
    const [store, setStore] = createStore({
      self: null as User | null,
      isLoading: false,
    })
    this.store = store
    this.setStore = setStore

    this.loadSelf().catch((e) => console.error('User store failed init'))
  }

  async loadSelf(): Promise<void> {
    const self = await this.db.getSelf()
    this.setStore('self', self)
  }

  get self(): User | null {
    return this.store.self
  }

  setDefaultTeam(teamId: string | null) {
    const current = this.self
    if (!current) {
      throw new Error('self not loaded')
    }

    this.updateSelf({
      ...this.self,
      defaultTeamId: teamId,
    })
  }

  setDefaultCity(cityId: string | null) {
    const current = this.self
    if (!current) {
      throw new Error('self not loaded')
    }

    this.updateSelf({
      ...this.self,
      defaultCityId: cityId,
    })
  }

  updateSelf(user: User): User {
    const current = unwrap(this.store.self)
    if (!current) {
      throw new Error('self not loaded')
    }
    this.setStore('self', user)

    withRollback(
      async () => {
        await this.db.update(user)
      },
      async () => {
        this.setStore('self', current)
      },
    )

    return user
  }
}
