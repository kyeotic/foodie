import { produce, unwrap } from 'solid-js/store'

import { Place } from './place'
import { untrack } from 'solid-js'
import { withRollback } from '../util/functions'
import { TrpcAppClient } from '../data/trpc'
import { SignalStore } from '../data/signalStore'
import { keyBy, values } from 'lodash'

interface PlaceSignalStore {
  places: Record<string, Place>
  isLoading: boolean
}

export class PlaceStore extends SignalStore<PlaceSignalStore> {
  constructor(
    private trpc: TrpcAppClient,
    init?: Promise<Place[]>,
  ) {
    super({
      places: {},
      isLoading: false,
    } as PlaceSignalStore)

    if (init) {
      this.setStore('isLoading', true)
      init.then((places) => {
        this.setStore({
          isLoading: false,
          places: keyBy(places, 'id'),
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
    //   const page = await this.db.getPage(pageIndex)
    //   batch(() => {
    //     this.setStore('isLoading', false)
    //     page.forEach((c) => this.store.places.set(c.id, c))
    //   })
    // } catch (e: any) {
    //   this.setStore('isLoading', false)
    //   console.error('place page failed', pageIndex, e)
    // }
  }

  get places() {
    return values(this.store.places)
  }

  get isLoading() {
    return this.store.isLoading
  }

  get(placeId: string): Place | null {
    return this.store.places[placeId] ?? null
  }

  getByName(name: string): Place | null {
    return (
      this.places.find(
        (r) => r.name.toLocaleLowerCase() === name.toLocaleLowerCase(),
      ) ?? null
    )
  }

  async create(place: Place): Promise<Place> {
    const dbPlace = await this.trpc.places.put.mutate(place)
    this.setStore('places', dbPlace.id, dbPlace)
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
    const current = untrack(() => unwrap(this.store.places[place.id]))
    if (!current) {
      throw Error('place not found, cannot update')
    }

    this.setStore('places', place.id, place)

    withRollback(
      async () => {
        this.setStore('places', place.id, place)
        await this.trpc.places.put.mutate(place)
      },
      async () => {
        this.setStore('places', place.id, current)
        onRollback?.()
      },
    )
  }

  async delete(placeId: string): Promise<void> {
    const current = this.get(placeId)
    if (!current) {
      throw Error('place not found, cannot update')
    }

    await withRollback(
      async () => {
        this.setStore(
          produce((store) => {
            delete store.places[placeId]
          }),
        )
        await this.trpc.places.delete.mutate({
          placeId,
          teamId: current.teamId,
        })
      },
      async () => {
        this.setStore('places', placeId, current)
      },
    )
  }
}
