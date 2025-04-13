import { router, authProcedure } from '../trpc.ts'
import { UserProfileSchema } from './types.ts'

export const userRouter = router({
  self: authProcedure.query(async ({ ctx: { user, stores } }) => {
    const self = await stores.users.get(user.id)
    if (!self) throw new Error('self has not been initialized somehow')
    return self
  }),
  updateProfile: authProcedure
    .input(UserProfileSchema)
    .mutation(async ({ input, ctx: { user, stores } }) => {
      return await stores.users.updateProfile(user.id, input)
    }),
})
