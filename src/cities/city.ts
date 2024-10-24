import { urlNanoid } from '../db/store'

export interface SerializableCity {
  id: string
  name: string
  state: string
  shortName: string
  teamId: string
  // gps: something
}

export type City = SerializableCity

export function serialize(city: City): SerializableCity {
  return { ...city }
}

export function deserialize(json: SerializableCity): City {
  return { ...json }
}

export function init(
  city: Partial<City> & { name: string; teamId: string },
): City {
  return {
    id: city.id ?? urlNanoid(),
    name: city.name,
    teamId: city.teamId,
    state: city.state ?? '',
    shortName: city.shortName ?? '',
  }
}
