import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { fetchRequestHandler } from '@trpc/server/adapters/fetch'
import { router } from './trpc'
import { createAppContext } from './context'
import { cityRouter } from './cities/cityRoutes'
import { placesRouter } from './places/placeRoutes'
import { tagRouter } from './tags/tagRoutes'
import { teamRouter } from './teams/teamRoutes'
import { userRouter } from './users/userRoutes'
import type { WorkerEnv } from './types'

const appRouter = router({
  cities: cityRouter,
  places: placesRouter,
  tags: tagRouter,
  teams: teamRouter,
  users: userRouter,
})

export type AppRouter = typeof appRouter

const app = new Hono<{ Bindings: WorkerEnv }>()

app.use('/api/*', cors())

app.all('/api/*', async (c) => {
  return fetchRequestHandler({
    endpoint: '/api',
    req: c.req.raw,
    router: appRouter,
    createContext: () => createAppContext(c.env, c.req.raw),
  })
})

app.get('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
