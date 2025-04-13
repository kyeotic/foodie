import { z } from 'zod'

export const CitySchema = z.object({
  id: z.string(),
  name: z.string(),
  state: z.string(),
  shortName: z.string(),
  teamId: z.string(),
})

export type City = z.infer<typeof CitySchema>
