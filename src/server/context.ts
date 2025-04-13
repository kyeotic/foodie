import type { FetchCreateContextFnOptions } from '@trpc/server/adapters/fetch'

import UserStore from './users/userStore.ts'
import CityStore from './cities/cityStore.ts'
import TeamStore from './teams/teamStore.ts'
import { lazy } from './util/lazy.ts'
import TagStore from './tags/tagStore.ts'
import PlaceStore from './places/placeStore.ts'
import config from './config.ts'

export interface InnerContext {
  stores: {
    users: UserStore
    cities: CityStore
    teams: TeamStore
    tags: TagStore
    places: PlaceStore
  }
}

// Only one context per app is needed, make sure we only ever make one
const appContext = lazy(createContext)

export async function createContext(): Promise<InnerContext> {
  const kv = await Deno.openKv(config.kv.targetUrl)
  const users = new UserStore(kv)
  const cities = new CityStore(kv)
  const teams = new TeamStore(kv, users)
  const tags = new TagStore(kv)
  const places = new PlaceStore(kv)
  return {
    kv,
    stores: {
      users,
      cities,
      teams,
      tags,
      places,
    },
  } as InnerContext
}

export async function createAppContext(opts: FetchCreateContextFnOptions) {
  const inner = await appContext()

  return {
    ...inner,
    req: opts.req,
  }
}

export type Context = Awaited<ReturnType<typeof createAppContext>>
