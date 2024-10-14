import { createStore, Store, type SetStoreFunction } from 'solid-js/store'

import { ReactiveMap } from '@solid-primitives/map'
import { CityDb } from './db'
import { City } from './city'
import { batch } from 'solid-js'
import { withRollback } from '../db/store'

interface CitySignalStore {
  cities: ReactiveMap<string, City>
  isLoading: boolean
}

export class CityStore {
  private store: Store<CitySignalStore>
  private setStore: SetStoreFunction<CitySignalStore>

  constructor(private db: CityDb) {
    this.db = db

    const [store, setStore] = createStore({
      cities: new ReactiveMap<string, City>(),
      isLoading: false,
    } as CitySignalStore)

    this.store = store
    this.setStore = setStore
    this.load().catch(() => console.error('city store init failed'))
  }

  async load(): Promise<void> {
    this.setStore('isLoading', true)
    let pageIndex = 0
    try {
      const page = await this.db.getPage({ page: pageIndex })
      batch(() => {
        this.setStore('isLoading', false)
        page.forEach((c) => this.store.cities.set(c.id, c))
      })
    } catch (e: any) {
      this.setStore('isLoading', false)
      console.error('city page failed', pageIndex, e)
    }
  }

  get cities() {
    return Array.from(this.store.cities.values()) as City[]
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(cityId: string): City | null {
    return this.store.cities.get(cityId) ?? null
  }

  async create(city: City): Promise<City> {
    const dbCity = await this.db.create(city)
    this.store.cities.set(dbCity.id, dbCity)
    return dbCity
  }

  async update(city: City): Promise<void> {
    const current = this.store.cities.get(city.id)
    if (!current) {
      throw Error('city not found, cannot update')
    }

    withRollback(
      async () => {
        this.store.cities.set(city.id, city)
        await this.db.update(city)
      },
      async () => {
        this.store.cities.set(city.id, current)
      },
    )
  }

  async delete(cityId: string): Promise<void> {
    const current = this.store.cities.get(cityId)
    if (!current) {
      throw Error('city not found, cannot update')
    }

    withRollback(
      async () => {
        this.store.cities.delete(cityId)
        await this.db.delete(cityId)
      },
      async () => {
        this.store.cities.set(cityId, current)
      },
    )
  }
}
