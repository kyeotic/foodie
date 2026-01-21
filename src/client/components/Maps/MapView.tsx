import { JSX, Show, createSignal, onMount } from 'solid-js'
import { useMaps } from './api'
import { GoogleMapPlace } from '../../places/place'
import Button from '../Button/Button'

export default function MapView(props: {
  place: GoogleMapPlace
}): JSX.Element {
  const maps = useMaps()

  return (
    <Show when={maps.maps && props.place.location}>
      <MapViewInner place={props.place} />
    </Show>
  )
}

function MapViewInner(props: { place: GoogleMapPlace }): JSX.Element {
  const maps = useMaps()
  const [isOpen, setIsOpen] = createSignal(false)
  let mapContainer: HTMLDivElement | undefined
  let mapInstance: google.maps.Map | undefined
  let markerInstance: google.maps.marker.AdvancedMarkerElement | undefined

  function initMap() {
    if (!mapContainer || !maps.maps || !props.place.location) return
    if (mapInstance) return

    mapInstance = new maps.maps.Map(mapContainer, {
      zoom: 16,
      center: props.place.location,
      colorScheme: maps.core?.ColorScheme.FOLLOW_SYSTEM,
      mapTypeControl: false,
      streetViewControl: false,
      fullscreenControl: false,
      zoomControl: true,
      mapId: 'foodie-place-view',
    })

    markerInstance = new google.maps.marker.AdvancedMarkerElement({
      map: mapInstance,
      position: props.place.location,
      title: props.place.displayName,
    })
  }

  function toggleMap() {
    const opening = !isOpen()
    setIsOpen(opening)
    if (opening) {
      // Small delay to allow DOM to render before initializing map
      setTimeout(initMap, 0)
    }
  }

  return (
    <div class="mt-2">
      <Button small onclick={toggleMap}>
        {isOpen() ? 'Hide Map' : 'Show Map'}
      </Button>
      <Show when={isOpen()}>
        <div
          ref={mapContainer}
          class="w-full h-80 mt-2 rounded-sm"
        />
      </Show>
    </div>
  )
}
