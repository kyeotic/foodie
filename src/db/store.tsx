import { createContext, useContext, type ParentProps, type JSX } from 'solid-js'
import { CityStore } from '../cities/store'
import { useDb } from './context'
import { RestaurantStore } from '../restaurants/store'

export interface Stores {
  cities: CityStore
  restaurants: RestaurantStore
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
  } as Stores

  return (
    <StoreContext.Provider value={stores}>
      {props.children}
    </StoreContext.Provider>
  )
}

export async function withRollback<T extends () => Promise<R>, R>(
  action: T,
  onFail: T,
  rethrow = true,
): Promise<R> {
  try {
    return await action()
  } catch (e: any) {
    const r = await onFail()
    if (rethrow) throw e
    return r
  }
}
