import z from 'zod'
import { router, authProcedure, requireIsInTeam } from '../trpc.ts'
import { TagSchema } from './types.ts'
import { TeamInput } from '../teams/types.ts'

export const tagRouter = router({
  getForUser: authProcedure.query(async ({ ctx }) => {
    const teams = await ctx.stores.teams.getByUser(ctx.user.id)
    const tags = await Promise.all(
      teams.map((team) => ctx.stores.tags.getByTeam(team.id)),
    )
    return tags.flat()
  }),
  put: authProcedure.input(TagSchema).mutation(async ({ input, ctx }) => {
    requireIsInTeam(ctx, ctx.user.id, input.teamId)
    return await ctx.stores.tags.put(input)
  }),
  delete: authProcedure
    .input(TeamInput({ tagId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      requireIsInTeam(ctx, ctx.user.id, input.teamId)
      return await ctx.stores.tags.delete(input.teamId, input.tagId)
    }),
})
