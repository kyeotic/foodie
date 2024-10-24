import { urlNanoid } from '../db/store'

export interface SerializableRestaurant {
  id: string
  name: string
  cityId: string
  teamId: string
  address: string
  location: string // replace with GPS type
  tags: string[]
}

export interface Restaurant {
  id: string
  name: string
  cityId: string
  teamId: string
  address: string
  location: string // replace with GPS type
  tags: string[]
}

export function serialize(restaurant: Restaurant): SerializableRestaurant {
  return { ...restaurant }
}

export function deserialize(json: SerializableRestaurant): Restaurant {
  return { ...json }
}

export function init(
  restaurant: Partial<Restaurant> & { cityId: string; teamId: string },
): Restaurant {
  return {
    id: restaurant.id ?? urlNanoid(),
    name: restaurant.name ?? '',
    cityId: restaurant.cityId,
    teamId: restaurant.teamId,
    address: restaurant.address ?? '',
    location: restaurant.location ?? '',
    tags: [],
  }
}
