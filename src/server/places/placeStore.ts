import { makeKey, listAllValues, batchGet, kvPut } from '../util/kv'
import { Place } from './types'

interface CityPlace {
  cityId: string
  placeId: string
}

interface PlaceTagRef {
  placeId: string
}

export default class PlaceStore {
  constructor(private readonly kv: KVNamespace) {}

  async get(teamId: string, placeId: string): Promise<Place | null> {
    return await this.kv.get<Place>(makeKey('PLACES', teamId, placeId), 'json')
  }

  async getByTeam(teamId: string): Promise<Place[]> {
    return await listAllValues<Place>(this.kv, makeKey('PLACES', teamId) + ':')
  }

  async getForCity(teamId: string, cityId: string): Promise<Place[]> {
    const refs = await listAllValues<CityPlace>(this.kv, makeKey('CITY_PLACES', cityId) + ':')
    return await batchGet<Place>(
      this.kv,
      refs.map((r) => makeKey('PLACES', teamId, r.placeId)),
    )
  }

  async put(place: Place): Promise<Place> {
    const existing = await this.get(place.teamId, place.id)

    await kvPut(this.kv, makeKey('PLACES', place.teamId, place.id), place)

    // update city index
    const oldCityId = existing?.cityId ?? null
    if (oldCityId && oldCityId !== place.cityId) {
      await this.kv.delete(makeKey('CITY_PLACES', oldCityId, place.id))
    }
    if (place.cityId) {
      await kvPut<CityPlace>(this.kv, makeKey('CITY_PLACES', place.cityId, place.id), {
        cityId: place.cityId,
        placeId: place.id,
      })
    }

    // update tag index: remove stale, add new
    const oldTags = existing?.tags ?? []
    const newTags = place.tags ?? []
    for (const tag of oldTags) {
      if (!newTags.includes(tag)) {
        await this.kv.delete(makeKey('PLACE_TAGS', tag, place.id))
      }
    }
    for (const tag of newTags) {
      if (!oldTags.includes(tag)) {
        await kvPut<PlaceTagRef>(this.kv, makeKey('PLACE_TAGS', tag, place.id), { placeId: place.id })
      }
    }

    return place
  }

  async delete(teamId: string, placeId: string): Promise<void> {
    await this.kv.delete(makeKey('PLACES', teamId, placeId))
  }
}
