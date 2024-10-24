import { createContext, useContext, type ParentProps, type JSX } from 'solid-js'
import { CityStore } from '../cities/store'
import { useDb } from './context'
import { RestaurantStore } from '../restaurants/store'
import { nanoid, customAlphabet } from 'nanoid'
import { TagStore } from '../tags/store'
import { TeamStore } from '../teams/store'
import UserStore from '../user/store'

const urlAlphabet =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ'
const urlNano = customAlphabet(urlAlphabet)

export interface Stores {
  cities: CityStore
  restaurants: RestaurantStore
  tags: TagStore
  teams: TeamStore
  users: UserStore
}

export const StoreContext = createContext<Stores>()

export function useStores(): Stores {
  const ctx = useContext(StoreContext)

  if (!ctx)
    throw new Error('useStores must be used within a StoreContext.Provider')

  return ctx
}

export function StoresProvider(props: ParentProps): JSX.Element {
  const db = useDb()
  const stores = {
    cities: new CityStore(db.cities),
    restaurants: new RestaurantStore(db.restaurants),
    tags: new TagStore(db.tags),
    teams: new TeamStore(db.teams),
    users: new UserStore(db.users),
  } as Stores

  return (
    <StoreContext.Provider value={stores}>
      {props.children}
    </StoreContext.Provider>
  )
}

export async function withRollback<R>(
  action: () => Promise<R>,
  onFail: (error: any) => Promise<R>,
  rethrow = true,
): Promise<R> {
  try {
    return await action()
  } catch (e: any) {
    console.error('rollback error', e)
    const r = await onFail(e)
    if (rethrow) throw e
    return r
  }
}

export function urlNanoid(): string {
  return urlNano(20)
}
