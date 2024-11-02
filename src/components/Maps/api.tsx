/// <reference types="@types/google.maps" />
import { Loader } from '@googlemaps/js-api-loader'
import { createContext, JSX, ParentProps, useContext } from 'solid-js'
import { createStore } from 'solid-js/store'

export const GMAP_API_KEY = import.meta.env.VITE_GMAP_API_KEY
// console.log('map key', GMAP_API_KEY) // "123"

const loader = new Loader({
  apiKey: GMAP_API_KEY,
  version: 'beta',
})

export interface MapContext {
  core: google.maps.CoreLibrary | null
  places: google.maps.PlacesLibrary | null
  maps: google.maps.MapsLibrary | null
  marker: google.maps.MarkerLibrary | null
  geo: GeolocationPosition | null
}

const MapsContext = createContext<MapContext>()

export function useMaps(): MapContext {
  const ctx = useContext(MapsContext)
  if (!ctx)
    throw new Error('useMaps must be used within a MapsProvider.Provider')

  return ctx
}

export function MapsProvider(props: ParentProps): JSX.Element {
  const [ctx, setCtx] = createStore<MapContext>({
    core: null,
    places: null,
    maps: null,
    marker: null,
    geo: null,
  })

  navigator.geolocation.getCurrentPosition(
    (pos) => {
      // console.log('geo', pos)
      setCtx('geo', pos)
    },
    (e) => console.error('geo error', e),
  )

  Promise.all([
    loader.importLibrary('core'),
    loader.importLibrary('places'),
    loader.importLibrary('maps'),
    loader.importLibrary('marker'),
  ]).then(([core, places, maps, marker]) => {
    // console.log('setting maps ctx', places)
    setCtx({ core, places, maps, marker })
  })

  return (
    <MapsContext.Provider value={ctx}>{props.children}</MapsContext.Provider>
  )
}
