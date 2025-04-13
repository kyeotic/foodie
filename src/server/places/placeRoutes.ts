import z from 'zod'
import { router, authProcedure, requireIsInTeam } from '../trpc.ts'
import { PlaceSchema } from './types.ts'
import { TeamInput } from '../teams/types.ts'

export const placesRouter = router({
  getForUser: authProcedure.query(async ({ ctx }) => {
    const teams = await ctx.stores.teams.getByUser(ctx.user.id)
    const places = await Promise.all(
      teams.map((team) => ctx.stores.places.getByTeam(team.id)),
    )
    return places.flat()
  }),
  put: authProcedure.input(PlaceSchema).mutation(async ({ input, ctx }) => {
    requireIsInTeam(ctx, ctx.user.id, input.teamId)
    return await ctx.stores.places.put(input)
  }),
  delete: authProcedure
    .input(TeamInput({ placeId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      requireIsInTeam(ctx, ctx.user.id, input.teamId)
      return await ctx.stores.places.delete(input.teamId, input.placeId)
    }),
})
