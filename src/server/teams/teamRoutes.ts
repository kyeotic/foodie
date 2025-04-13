import z from 'zod'
import { router, authProcedure } from '../trpc.ts'
import { TeamSchema } from './types.ts'

export const teamRouter = router({
  getUserTeams: authProcedure.query(async ({ ctx }) => {
    return await ctx.stores.teams.getByUser(ctx.user.id)
  }),
  /**
   * Returns all the cities, places, and tags for the user's teams.
   * This is used to populate the app data for the user.
   */
  appData: authProcedure.query(async ({ ctx }) => {
    const teams = await ctx.stores.teams.getByUser(ctx.user.id)
    const [self, cities, places, tags] = await Promise.all([
      ctx.stores.users.get(ctx.user.id),
      Promise.all(teams.map((team) => ctx.stores.cities.getByTeam(team.id))),
      Promise.all(teams.map((team) => ctx.stores.places.getByTeam(team.id))),
      Promise.all(teams.map((team) => ctx.stores.tags.getByTeam(team.id))),
    ])
    return {
      self: self!,
      teams,
      cities: cities.flat(),
      places: places.flat(),
      tags: tags.flat(),
    }
  }),
  create: authProcedure
    .input(
      z.object({
        team: TeamSchema,
      }),
    )
    .mutation(async ({ input, ctx }) => {
      if (input.team.ownerId !== ctx.user.id) {
        throw new Error('You must be the owner of the team to create it')
      }
      return await ctx.stores.teams.create(input.team)
    }),
  update: authProcedure.input(TeamSchema).mutation(async ({ input, ctx }) => {
    const dbTeam = await ctx.stores.teams.get(input.id)
    if (!dbTeam) {
      throw new Error('Team not found')
    }
    if (dbTeam.ownerId !== ctx.user.id) {
      throw new Error('You must be the owner of the team to update it')
    }
    return await ctx.stores.teams.update(input)
  }),
  delete: authProcedure
    .input(
      z.object({
        teamId: z.string(),
      }),
    )
    .mutation(async ({ input, ctx }) => {
      const team = await ctx.stores.teams.get(input.teamId)
      if (!team) return
      if (team.ownerId !== ctx.user.id) {
        throw new Error('You must be the owner of the team to delete it')
      }
      return await ctx.stores.teams.delete(input.teamId)
    }),
  getMembers: authProcedure
    .input(z.object({ teamId: z.string() }))
    .query(async ({ input, ctx }) => {
      return await ctx.stores.teams.getMembers(input.teamId)
    }),
  addMember: authProcedure
    .input(z.object({ teamId: z.string(), username: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const team = await ctx.stores.teams.get(input.teamId)
      if (!team) {
        throw new Error('Team not found')
      }
      const user = await ctx.stores.users.getByUsername(input.username)
      if (!user) {
        throw new Error('User not found')
      }
      const members = await ctx.stores.teams.getMembers(input.teamId)
      if (members.find((m) => m.userId === user.id)) {
        throw new Error('User already in team')
      }
      return await ctx.stores.teams.addMember({
        teamId: team.id,
        teamName: team.name,
        userId: user.id,
        username: user.profile.username,
      })
    }),
  removeMember: authProcedure
    .input(z.object({ teamId: z.string(), userId: z.string() }))
    .mutation(async ({ input, ctx }) => {
      const team = await ctx.stores.teams.get(input.teamId)
      if (!team) {
        throw new Error('Team not found')
      }
      if (team.ownerId === input.userId) {
        throw new Error('You cannot remove the owner of the team')
      }
      return await ctx.stores.teams.removeMember(input.teamId, input.userId)
    }),
})
