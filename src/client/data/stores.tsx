import { type ParentProps } from 'solid-js'
import { CityStore } from '../cities/store'
import { PlaceStore } from '../places/store'
import { TagStore } from '../tags/store'
import { TeamStore } from '../teams/store'
import UserStore from '../user/store'
import { requiredContext } from '../util/context'
import { useTrpc } from './trpc'

export interface Stores {
  cities: CityStore
  places: PlaceStore
  tags: TagStore
  teams: TeamStore
  users: UserStore
}

const { use: useStores, Provider: StoresProvider } = requiredContext<
  Stores,
  ParentProps
>('AppStores', (props) => {
  const trpc = useTrpc()

  const appData = trpc.teams.appData.query()

  const users = new UserStore(
    trpc,
    appData.then((data) => data.self),
  )

  const stores = {
    cities: new CityStore(
      trpc,
      appData.then((data) => data.cities),
    ),
    places: new PlaceStore(
      trpc,
      appData.then((data) => data.places),
    ),
    tags: new TagStore(
      trpc,
      appData.then((data) => data.tags),
    ),
    teams: new TeamStore(
      trpc,
      users,
      appData.then((data) => data.teams),
    ),
    users,
  } as Stores

  return stores
})

export { StoresProvider, useStores }
