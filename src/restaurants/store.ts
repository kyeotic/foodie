import {
  createStore,
  Store,
  unwrap,
  type SetStoreFunction,
} from 'solid-js/store'

import { ReactiveMap } from '@solid-primitives/map'
import { RestaurantDb } from './db'
import { Restaurant } from './restaurant'
import { batch, untrack } from 'solid-js'
import { withRollback } from '../db/store'

interface RestaurantSignalStore {
  restaurants: ReactiveMap<string, Restaurant>
  isLoading: boolean
}

export class RestaurantStore {
  private store: Store<RestaurantSignalStore>
  private setStore: SetStoreFunction<RestaurantSignalStore>

  constructor(private db: RestaurantDb) {
    this.db = db

    const [store, setStore] = createStore({
      restaurants: new ReactiveMap<string, Restaurant>(),
      isLoading: false,
    } as RestaurantSignalStore)

    this.store = store
    this.setStore = setStore
    this.load().catch(() => console.error('restaurant store init failed'))
  }

  async load(): Promise<void> {
    this.setStore('isLoading', true)
    let pageIndex = 0
    try {
      const page = await this.db.getPage(pageIndex)
      batch(() => {
        this.setStore('isLoading', false)
        page.forEach((c) => this.store.restaurants.set(c.id, c))
      })
    } catch (e: any) {
      this.setStore('isLoading', false)
      console.error('restaurant page failed', pageIndex, e)
    }
  }

  get restaurants() {
    return Array.from(this.store.restaurants.values()) as Restaurant[]
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(restaurantId: string): Restaurant | null {
    return this.store.restaurants.get(restaurantId) ?? null
  }

  getByName(name: string): Restaurant | null {
    return (
      this.restaurants.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  async create(restaurant: Restaurant): Promise<Restaurant> {
    const dbRestaurant = await this.db.create(restaurant)
    this.store.restaurants.set(dbRestaurant.id, dbRestaurant)
    return dbRestaurant
  }

  // async update(restaurant: Restaurant): Promise<void> {
  //   const current = this.store.restaurants.get(restaurant.id)
  //   if (!current) {
  //     throw Error('restaurant not found, cannot update')
  //   }

  //   await withRollback(
  //     async () => {
  //       this.store.restaurants.set(restaurant.id, restaurant)
  //       await this.db.update(restaurant)
  //     },
  //     async () => {
  //       this.store.restaurants.set(restaurant.id, current)
  //     },
  //   )
  // }

  update(restaurant: Restaurant, onRollback?: () => void): void {
    const current = untrack(() =>
      unwrap(this.store.restaurants.get(restaurant.id)),
    )
    if (!current) {
      throw Error('restaurant not found, cannot update')
    }

    this.store.restaurants.set(restaurant.id, restaurant)

    withRollback(
      async () => {
        this.store.restaurants.set(restaurant.id, restaurant)
        await this.db.update(restaurant)
      },
      async () => {
        this.store.restaurants.set(restaurant.id, current)
        onRollback?.()
      },
    )
  }

  async delete(restaurantId: string): Promise<void> {
    const current = this.store.restaurants.get(restaurantId)
    if (!current) {
      throw Error('restaurant not found, cannot update')
    }

    await withRollback(
      async () => {
        this.store.restaurants.delete(restaurantId)
        await this.db.delete(restaurantId)
      },
      async () => {
        this.store.restaurants.set(restaurantId, current)
      },
    )
  }
}
