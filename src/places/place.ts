import { urlNanoid } from '../db/store'

export interface GoogleMapLocation {
  lat: number
  lng: number
}

export interface SerializablePlace {
  id: string
  name: string
  cityId: string
  teamId: string
  address: string
  location: string // replace with GPS type
  tags: string[]
}

export interface Place {
  id: string
  name: string
  cityId: string
  teamId: string
  address: string
  location: string // replace with GPS type
  tags: string[]
  googleMapsPlace?: GoogleMapPlace
}

export interface GoogleMapPlace {
  id: string
  displayName: string
  formattedAddress: string
  location: GoogleMapLocation
}

export function serialize(place: Place): SerializablePlace {
  return { ...place }
}

export function deserialize(json: SerializablePlace): Place {
  return { ...json }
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
    location: place.location ?? '',
    tags: [],
    googleMapsPlace: place.googleMapsPlace,
  }
}
