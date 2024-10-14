import { nanoid } from 'nanoid'

export interface SerializableRestaurant {
  id: string
  name: string
  cityId: string
  address: string
  location: string // replace with GPS type
}

export interface Restaurant {
  id: string
  name: string
  cityId: string
  address: string
  location: string // replace with GPS type
}

export function serialize(restaurant: Restaurant): SerializableRestaurant {
  return { ...restaurant }
}

export function deserialize(json: SerializableRestaurant): Restaurant {
  return { ...json }
}

export function init(
  restaurant: Partial<Restaurant> & { cityId: string },
): Restaurant {
  return {
    id: restaurant.id ?? nanoid(),
    name: restaurant.name ?? '',
    cityId: restaurant.cityId,
    address: restaurant.address ?? '',
    location: restaurant.location ?? '',
  }
}
