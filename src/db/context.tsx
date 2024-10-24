import { createContext, useContext, type ParentProps, type JSX } from 'solid-js'
import { CityDb } from '../cities/db'
import { useAuth, useSupabase } from '../auth/SupabaseProvider'
import { RestaurantDb } from '../restaurants/db'
import { TagDb } from '../tags/db'
import { TeamDb } from '../teams/db'
import { UserDb } from '../user/db'

export interface Db {
  cities: CityDb
  restaurants: RestaurantDb
  tags: TagDb
  teams: TeamDb
  users: UserDb
}

export const DbContext = createContext<Db>()

export function useDb(): Db {
  const ctx = useContext(DbContext)

  if (!ctx) throw new Error('useDb must be used within a DbContext.Provider')

  return ctx
}

export function DbProvider(props: ParentProps): JSX.Element {
  const supabase = useSupabase()
  const auth = useAuth()
  const db = {
    cities: new CityDb({ supabase, auth }),
    restaurants: new RestaurantDb({ supabase, auth }),
    tags: new TagDb({ supabase, auth }),
    teams: new TeamDb({ supabase, auth }),
    users: new UserDb({ supabase, auth }),
  } as Db

  return <DbContext.Provider value={db}>{props.children}</DbContext.Provider>
}
