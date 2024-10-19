import UserSecurity from '../auth/UserSecurity'
import NewCityPage from '../cities/NewCity'
import Cities from '../cities/Cities'
import NewRestaurantPage from '../restaurants/RestaurantNew'
import Restaurants from '../restaurants/Restaurants'
import RestaurantEditPage from '../restaurants/RestaurantEdit'
import Tags from '../tags/Tags'
import Teams from '../teams/Teams'
import TeamEditPage from '../teams/TeamEdit'

export const HOME = '/'
export const UTIL = '/util'
export const USER_SECURITY = '/user/security'

export const CITIES = '/cities'
export const CITIES_NEW = '/cities/new'
export const CITY = (id: string) => `/cities/${id}`

export const RESTAURANTS = '/restaurants'
export const RESTAURANTS_NEW = '/restaurants/new'
export const RESTAURANT = (id: string) => `/restaurants/${id ?? ''}`

export const TAGS = '/tags'

export const TEAMS = '/teams'
export const TEAM = (id: string) => `/teams/${id}`

export const routes = [
  {
    path: HOME,
    component: () => <Restaurants />,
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
    path: RESTAURANTS_NEW,
    component: () => <NewRestaurantPage />,
  },
  {
    path: RESTAURANTS,
    component: () => <Restaurants />,
  },
  {
    path: RESTAURANT(':id'),
    component: () => <RestaurantEditPage />,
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
