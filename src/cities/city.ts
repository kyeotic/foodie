import { urlNanoid } from '../db/store'
import { parseJSON } from 'date-fns'
import { filter } from 'lodash'

export interface SerializableCity {
  id: string
  name: string
  state: string
  shortName: string
  // gps: something
}

export type City = SerializableCity

export function serialize(city: City): SerializableCity {
  return { ...city }
}

export function deserialize(json: SerializableCity): City {
  return { ...json }
}

export function init(city: Partial<City>): City {
  return {
    id: city.id ?? urlNanoid(),
    name: city.name ?? '',
    state: city.state ?? '',
    shortName: city.shortName ?? '',
  }
}
