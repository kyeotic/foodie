import { z } from 'zod'

export const TeamSchema = z.object({
  id: z.string(),
  name: z.string(),
  ownerId: z.string(),
  ownerUsername: z.string().optional(),
})

export const TeamMemberSchema = z.object({
  teamId: z.string(),
  teamName: z.string(),
  userId: z.string(),
  username: z.string().optional().nullable(),
})

export type Team = z.infer<typeof TeamSchema>
export type TeamMember = z.infer<typeof TeamMemberSchema>

export const TeamInputSchema = z.object({
  teamId: z.string(),
})

export function TeamInput<T extends z.ZodRawShape>(schema: T) {
  return z.intersection(TeamInputSchema, z.object(schema))
}
