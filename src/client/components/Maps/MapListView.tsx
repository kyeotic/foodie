import { JSX, Show, createSignal, createEffect, on } from 'solid-js'
import { useMaps } from './api'
import { GoogleMapPlace } from '../../places/place'
import { Place } from '../../../server/places/types'
import Button from '../Button/Button'

export default function MapListView(props: {
  places: Place[]
}): JSX.Element {
  const maps = useMaps()

  const placesWithLocation = () =>
    props.places.filter((p) => p.googleMapsPlace?.location)

  return (
    <Show when={maps.maps && placesWithLocation().length > 0}>
      <MapListViewInner places={placesWithLocation()} />
    </Show>
  )
}

function MapListViewInner(props: { places: Place[] }): JSX.Element {
  const maps = useMaps()
  const [isOpen, setIsOpen] = createSignal(false)
  let mapContainer: HTMLDivElement | undefined
  let mapInstance: google.maps.Map | undefined
  let markers: google.maps.marker.AdvancedMarkerElement[] = []

  function clearMarkers() {
    markers.forEach((m) => (m.map = null))
    markers = []
  }

  function initMap() {
    if (!mapContainer || !maps.maps) return

    // Calculate bounds to fit all markers
    const bounds = new google.maps.LatLngBounds()
    props.places.forEach((place) => {
      if (place.googleMapsPlace?.location) {
        bounds.extend(place.googleMapsPlace.location)
      }
    })

    const center = bounds.getCenter()

    if (!mapInstance) {
      mapInstance = new maps.maps.Map(mapContainer, {
        zoom: 12,
        center: center,
        colorScheme: maps.core?.ColorScheme.FOLLOW_SYSTEM,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: true,
        zoomControl: true,
        mapId: 'foodie-places-list',
      })
    }

    // Fit bounds with padding
    mapInstance.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 })

    // Add markers for each place
    clearMarkers()
    props.places.forEach((place) => {
      if (place.googleMapsPlace?.location) {
        const marker = new google.maps.marker.AdvancedMarkerElement({
          map: mapInstance,
          position: place.googleMapsPlace.location,
          title: place.name,
        })
        markers.push(marker)
      }
    })
  }

  // Update markers when places change while map is open
  createEffect(
    on(
      () => props.places,
      () => {
        if (isOpen() && mapInstance) {
          initMap()
        }
      },
    ),
  )

  function toggleMap() {
    const opening = !isOpen()
    setIsOpen(opening)
    if (opening) {
      setTimeout(initMap, 0)
    }
  }

  return (
    <div class="mb-4">
      <Button small onclick={toggleMap}>
        {isOpen() ? 'Hide Map' : 'Show Map'}
      </Button>
      <Show when={isOpen()}>
        <div ref={mapContainer} class="w-full h-96 mt-2 rounded-sm" />
      </Show>
    </div>
  )
}
