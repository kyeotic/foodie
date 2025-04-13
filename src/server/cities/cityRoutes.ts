import z from 'zod'
import { router, authProcedure, requireIsInTeam } from '../trpc.ts'
import { CitySchema } from './types.ts'
import { TeamInput } from '../teams/types.ts'

export const cityRouter = router({
  getForUser: authProcedure.query(async ({ ctx }) => {
    const teams = await ctx.stores.teams.getByUser(ctx.user.id)
    const cities = await Promise.all(
      teams.map((team) => ctx.stores.cities.getByTeam(team.id)),
    )
    return cities.flat()
  }),
  // Seperate create and update to stop the TeamId from being changed???
  // WHY I JUST REMOVED THIS BUT MAYBE I SHOULLDNT HAVE?
  put: authProcedure.input(CitySchema).mutation(async ({ input, ctx }) => {
    requireIsInTeam(ctx, ctx.user.id, input.teamId)
    return await ctx.stores.cities.put(input)
  }),
  delete: authProcedure
    .input(TeamInput({ cityId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      requireIsInTeam(ctx, ctx.user.id, input.teamId)
      return await ctx.stores.cities.delete(input.teamId, input.cityId)
    }),
})
