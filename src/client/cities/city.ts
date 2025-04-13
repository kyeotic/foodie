import { City } from '../../server/cities/types'
import { urlNanoid } from '../data/ids'

export { type City }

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
