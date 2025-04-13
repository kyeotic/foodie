import { urlNanoid } from '../data/ids'
import { Place } from '../../server/places/types'

export { type Place }

export function init(
  place: Partial<Place> & { cityId: string; teamId: string },
): Place {
  return {
    id: place.id ?? urlNanoid(),
    name: place.name ?? '',
    cityId: place.cityId,
    teamId: place.teamId,
    address: place.address ?? '',
    url: place.url ?? '',
    rating: place.rating ?? 0,
    tags: [],
    googleMapsPlace: place.googleMapsPlace,
  }
}
