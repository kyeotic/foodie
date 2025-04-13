import {
  listAllValues,
  associativeIndex,
  singularIndex,
  makeSet,
  batchGet,
} from '@kyeotic/server/kv'
import { Place } from './types.ts'

interface CityPlace {
  cityId: string
  placeId: string
}

const PLACES = makeSet('PLACES')
const TAGS = makeSet('PLACE_TAGS')
const CITY_PLACES = makeSet('CITY_PLACES')

const tagIndex = associativeIndex(
  // Key by tag FIRST so that we can use the index to find all places for a tag
  (place: Place, tag: string) => TAGS(tag, place.id),
  (place: Place) => place.tags,
  (place: Place) => ({ placeId: place.id }),
)

const cityIndex = singularIndex(
  (place: Place) => CITY_PLACES(place.cityId, place.id),
  (place: Place) => place.cityId,
  (place: Place) => ({ placeId: place.id }),
)

export default class PlaceStore {
  constructor(private readonly kv: Deno.Kv) {}

  async get(teamId: string, placeId: string): Promise<Place | null> {
    return (await this.kv.get<Place>(PLACES(teamId, placeId)))?.value
  }

  async getByTeam(teamId: string): Promise<Place[]> {
    return await listAllValues(this.kv, PLACES(teamId))
  }

  async getForCity(teamId: string, cityId: string): Promise<Place[]> {
    const refs = await listAllValues<CityPlace>(this.kv, CITY_PLACES(cityId))
    const places = await batchGet<Place>(
      this.kv,
      refs.map((r) => PLACES(teamId, r.placeId)),
    )
    return places
  }

  async put(place: Place): Promise<Place> {
    const existing = await this.kv.get<Place>(PLACES(place.teamId, place.id))

    const txn = this.kv
      .atomic()
      .check(existing)
      .set(PLACES(place.teamId, place.id), place)

    cityIndex(txn, place, existing?.value)
    tagIndex(txn, place, existing?.value)

    await txn.commit()

    return place
  }

  async delete(teamId: string, placeId: string): Promise<void> {
    await this.kv.delete(PLACES(teamId, placeId))
  }
}
