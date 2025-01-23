import { urlNanoid } from '../db/store'

export interface City {
  id: string
  name: string
  state: string
  shortName: string
  teamId: string
  // gps: something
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
