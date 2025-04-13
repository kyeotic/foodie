import { z } from 'zod'

export const TagSchema = z.object({
  id: z.string(),
  name: z.string(),
  teamId: z.string(),
  description: z.string(),
  color: z.string(),
})

export type Tag = z.infer<typeof TagSchema>
