import { City } from './city'
import { withRollback } from '../util/functions'
import { SignalStore } from '../data/signalStore'
import { TrpcAppClient } from '../data/trpc'
import { keyBy, values } from 'lodash'
import { produce } from 'solid-js/store'

interface CitySignalStore {
  cities: Record<string, City>
  isLoading: boolean
}

export class CityStore extends SignalStore<CitySignalStore> {
  constructor(
    private trpc: TrpcAppClient,
    init?: Promise<City[]>,
  ) {
    super({
      cities: {},
      isLoading: false,
    } as CitySignalStore)

    if (init) {
      this.setStore('isLoading', true)
      init.then((cities) => {
        this.setStore({
          isLoading: false,
          cities: keyBy(cities, 'id'),
        })
      })
    } else {
      this.load().catch(() => console.error('city store init failed'))
    }
  }

  async load(): Promise<void> {
    // UNUSED WITH INIT
    // this.setStore('isLoading', true)
    // let pageIndex = 0
    // try {
    //   const page = await this.trpc.cities.getForTeam({ teamId: '1' })
    //   batch(() => {
    //     this.setStore('isLoading', false)
    //     page.forEach((c) => this.store.cities.set(c.id, c))
    //   })
    // } catch (e: any) {
    //   this.setStore('isLoading', false)
    //   console.error('city page failed', pageIndex, e)
    // }
  }

  get cities(): City[] {
    return values(this.store.cities)
  }

  get isLoading() {
    return this.store.isLoading
  }
  get(cityId: string): City | null {
    return this.store.cities[cityId] ?? null
  }

  async create(city: City): Promise<City> {
    const dbCity = await this.trpc.cities.put.mutate(city)
    this.setStore('cities', dbCity.id, dbCity)
    return dbCity
  }

  async update(city: City): Promise<void> {
    const current = this.get(city.id)
    if (!current) {
      throw Error('city not found, cannot update')
    }
    if (current.teamId !== city.teamId) {
      throw Error('teamId cannot be changed')
    }

    withRollback(
      async () => {
        this.setStore('cities', city.id, city)
        await this.trpc.cities.put.mutate(city)
      },
      async () => {
        this.setStore('cities', city.id, current)
      },
    )
  }

  async delete(cityId: string): Promise<void> {
    const current = this.get(cityId)
    if (!current) {
      throw Error('city not found, cannot update')
    }

    withRollback(
      async () => {
        this.setStore(
          produce((store) => {
            delete store.cities[cityId]
          }),
        )
        await this.trpc.cities.delete.mutate({ cityId, teamId: current.teamId })
      },
      async () => {
        this.setStore('cities', cityId, current)
      },
    )
  }
}
