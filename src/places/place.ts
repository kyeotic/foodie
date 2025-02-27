import { urlNanoid } from '../db/store'

export interface GoogleMapLocation {
  lat: number
  lng: number
}

export interface Place {
  id: string
  name: string
  cityId: string
  teamId: string
  address: string
  tags: string[]
  url: string
  rating: number
  googleMapsPlace?: GoogleMapPlace
}

export interface GoogleMapPlace {
  id: string
  displayName: string
  formattedAddress: string
  location: GoogleMapLocation
}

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
