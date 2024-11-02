import {
  createStore,
  Store,
  unwrap,
  type SetStoreFunction,
} from 'solid-js/store'

import { ReactiveMap } from '@solid-primitives/map'
import { PlaceDb } from './db'
import { Place } from './place'
import { batch, untrack } from 'solid-js'
import { withRollback } from '../db/store'

interface PlaceSignalStore {
  places: ReactiveMap<string, Place>
  isLoading: boolean
}

export class PlaceStore {
  private store: Store<PlaceSignalStore>
  private setStore: SetStoreFunction<PlaceSignalStore>

  constructor(private db: PlaceDb) {
    this.db = db

    const [store, setStore] = createStore({
      places: new ReactiveMap<string, Place>(),
      isLoading: false,
    } as PlaceSignalStore)

    this.store = store
    this.setStore = setStore
    this.load().catch(() => console.error('place store init failed'))
  }

  async load(): Promise<void> {
    this.setStore('isLoading', true)
    let pageIndex = 0
    try {
      const page = await this.db.getPage(pageIndex)
      batch(() => {
        this.setStore('isLoading', false)
        page.forEach((c) => this.store.places.set(c.id, c))
      })
    } catch (e: any) {
      this.setStore('isLoading', false)
      console.error('place page failed', pageIndex, e)
    }
  }

  get places() {
    return Array.from(this.store.places.values()) as Place[]
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(placeId: string): Place | null {
    return this.store.places.get(placeId) ?? null
  }

  getByName(name: string): Place | null {
    return (
      this.places.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  async create(place: Place): Promise<Place> {
    const dbPlace = await this.db.create(place)
    this.store.places.set(dbPlace.id, dbPlace)
    return dbPlace
  }

  // async update(place: Place): Promise<void> {
  //   const current = this.store.places.get(place.id)
  //   if (!current) {
  //     throw Error('place not found, cannot update')
  //   }

  //   await withRollback(
  //     async () => {
  //       this.store.places.set(place.id, place)
  //       await this.db.update(place)
  //     },
  //     async () => {
  //       this.store.places.set(place.id, current)
  //     },
  //   )
  // }

  update(place: Place, onRollback?: () => void): void {
    const current = untrack(() => unwrap(this.store.places.get(place.id)))
    if (!current) {
      throw Error('place not found, cannot update')
    }

    this.store.places.set(place.id, place)

    withRollback(
      async () => {
        this.store.places.set(place.id, place)
        await this.db.update(place)
      },
      async () => {
        this.store.places.set(place.id, current)
        onRollback?.()
      },
    )
  }

  async delete(placeId: string): Promise<void> {
    const current = this.store.places.get(placeId)
    if (!current) {
      throw Error('place not found, cannot update')
    }

    await withRollback(
      async () => {
        this.store.places.delete(placeId)
        await this.db.delete(placeId)
      },
      async () => {
        this.store.places.set(placeId, current)
      },
    )
  }
}
