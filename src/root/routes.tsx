import { Router, Route } from '@solidjs/router'

import UserSecurity from '../auth/UserSecurity'
import NewCityPage from '../cities/NewCity'
import Cities from '../cities/Cities'
import NewPlacePage from '../places/PlaceNew'
import Places from '../places/Places'
import PlaceEditPage from '../places/PlaceEdit'
import Tags from '../tags/Tags'
import Teams from '../teams/Teams'
import TeamEditPage from '../teams/TeamEdit'
import { Component, JSX } from 'solid-js'

export const HOME = '/'
export const UTIL = '/util'
export const USER_SECURITY = '/user/security'

export const CITIES = '/cities'
export const CITIES_NEW = '/cities/new'
export const CITY = (id: string) => `/cities/${id}`

export const PLACES = '/places'
export const PLACES_NEW = '/places/new'
export const PLACE = (id: string) => {
  // console.log('place link', encodeURI(id))
  return `/places/${encodeURI(id) ?? ''}`
}

export const TAGS = '/tags'

export const TEAMS = '/teams'
export const TEAM = (id: string) => `/teams/${id}`

export function Routes(props: { root: Component }): JSX.Element {
  return (
    <Router root={props.root}>
      <Route path={HOME} component={Places} />
      <Route path={USER_SECURITY} component={UserSecurity} />
      <Route path={CITIES_NEW} component={NewCityPage} />
      <Route path={CITIES} component={Cities} />
      <Route path={PLACES_NEW} component={NewPlacePage} />
      <Route path={PLACES} component={Places} />
      <Route path={`${PLACES}/:id`} component={PlaceEditPage} />
      <Route path={TAGS} component={Tags} />
      <Route path={TEAMS} component={Teams} />
      <Route path={`${TEAMS}/:id`} component={TeamEditPage} />
    </Router>
  )
}
