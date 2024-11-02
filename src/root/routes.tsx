import UserSecurity from '../auth/UserSecurity'
import NewCityPage from '../cities/NewCity'
import Cities from '../cities/Cities'
import NewPlacePage from '../places/PlaceNew'
import Places from '../places/Places'
import PlaceEditPage from '../places/PlaceEdit'
import Tags from '../tags/Tags'
import Teams from '../teams/Teams'
import TeamEditPage from '../teams/TeamEdit'

export const HOME = '/'
export const UTIL = '/util'
export const USER_SECURITY = '/user/security'

export const CITIES = '/cities'
export const CITIES_NEW = '/cities/new'
export const CITY = (id: string) => `/cities/${id}`

export const PLACES = '/places'
export const PLACES_NEW = '/places/new'
export const PLACE = (id: string) => `/places/${id ?? ''}`

export const TAGS = '/tags'

export const TEAMS = '/teams'
export const TEAM = (id: string) => `/teams/${id}`

export const routes = [
  {
    path: HOME,
    component: () => <Places />,
  },
  {
    path: USER_SECURITY,
    component: () => <UserSecurity />,
  },
  {
    path: CITIES_NEW,
    component: () => <NewCityPage />,
  },
  {
    path: CITIES,
    component: () => <Cities />,
  },
  {
    path: PLACES_NEW,
    component: () => <NewPlacePage />,
  },
  {
    path: PLACES,
    component: () => <Places />,
  },
  {
    path: PLACE(':id'),
    component: () => <PlaceEditPage />,
  },
  {
    path: TAGS,
    component: () => <Tags />,
  },
  {
    path: TEAMS,
    component: () => <Teams />,
  },
  {
    path: TEAM(':id'),
    component: () => <TeamEditPage />,
  },
]
