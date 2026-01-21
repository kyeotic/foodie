import { z } from 'zod'

export const GoogleMapLocationSchema = z.object({
  lat: z.number(),
  lng: z.number(),
})

export const GoogleMapPlaceSchema = z.object({
  id: z.string(),
  displayName: z.string(),
  formattedAddress: z.string(),
  location: GoogleMapLocationSchema,
})

export const PlaceSchema = z.object({
  id: z.string(),
  name: z.string(),
  cityId: z.string(),
  teamId: z.string(),
  address: z.string(),
  tags: z.string().array(),
  url: z.string().optional(),
  rating: z.number().min(0).max(5),
  googleMapsPlace: GoogleMapPlaceSchema.optional(),
})

export type Place = z.infer<typeof PlaceSchema>
