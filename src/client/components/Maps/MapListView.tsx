import { JSX, Show, createEffect, on, Accessor, onMount } from 'solid-js'
import { useMaps } from './api'
import { Place } from '../../../server/places/types'

const MARKER_STYLES = {
  default: 'bg-red-600 text-white px-2 py-1 rounded-full text-sm font-medium shadow',
  highlighted:
    'bg-green-600 text-white px-2 py-1 rounded-full text-sm font-bold shadow-lg scale-110 transition-transform',
}

interface MarkerData {
  marker: google.maps.marker.AdvancedMarkerElement
  placeId: string
}

export default function MapListView(props: {
  places: Place[]
  isOpen: Accessor<boolean>
  hoveredPlaceId?: Accessor<string | null>
  onHoverPlace?: (placeId: string | null) => void
  class?: string
}): JSX.Element {
  const maps = useMaps()

  const placesWithLocation = () =>
    props.places.filter((p) => p.googleMapsPlace?.location)

  return (
    <Show when={props.isOpen()}>
      <Show
        when={maps.maps && placesWithLocation().length > 0}
        fallback={<div class={props.class}>No places with locations</div>}
      >
        <MapListViewInner
          places={placesWithLocation()}
          hoveredPlaceId={props.hoveredPlaceId}
          onHoverPlace={props.onHoverPlace}
          class={props.class}
        />
      </Show>
    </Show>
  )
}

function MapListViewInner(props: {
  places: Place[]
  hoveredPlaceId?: Accessor<string | null>
  onHoverPlace?: (placeId: string | null) => void
  class?: string
}): JSX.Element {
  const maps = useMaps()
  let mapContainer: HTMLDivElement | undefined
  let mapInstance: google.maps.Map | undefined
  let markersMap: Map<string, MarkerData> = new Map()
  let infoWindow: google.maps.InfoWindow | undefined

  function clearMarkers() {
    markersMap.forEach((data) => (data.marker.map = null))
    markersMap = new Map()
  }

  function createMarkerContent(name: string, highlighted: boolean): HTMLElement {
    const div = document.createElement('div')
    div.className = highlighted ? MARKER_STYLES.highlighted : MARKER_STYLES.default
    div.textContent = name
    return div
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

      infoWindow = new google.maps.InfoWindow()
    }

    // Fit bounds with padding
    mapInstance.fitBounds(bounds, { top: 50, right: 50, bottom: 50, left: 50 })

    // Add markers for each place
    clearMarkers()
    props.places.forEach((place) => {
      if (place.googleMapsPlace?.location) {
        const content = createMarkerContent(place.name, false)
        const marker = new google.maps.marker.AdvancedMarkerElement({
          map: mapInstance,
          position: place.googleMapsPlace.location,
          title: place.name,
          content: content,
        })

        // Add hover listeners
        marker.element?.addEventListener('mouseenter', () => {
          props.onHoverPlace?.(place.id)
          infoWindow?.setContent(`<div class="font-bold">${place.name}</div>`)
          infoWindow?.open({ map: mapInstance, anchor: marker })
        })

        marker.element?.addEventListener('mouseleave', () => {
          props.onHoverPlace?.(null)
          infoWindow?.close()
        })

        markersMap.set(place.id, { marker, placeId: place.id })
      }
    })
  }

  // Update markers when places change
  createEffect(
    on(
      () => props.places,
      () => {
        if (mapInstance) {
          initMap()
        }
      },
    ),
  )

  // Highlight marker when hoveredPlaceId changes (from table hover)
  createEffect(
    on(
      () => props.hoveredPlaceId?.(),
      (hoveredId) => {
        markersMap.forEach((data, placeId) => {
          const place = props.places.find((p) => p.id === placeId)
          if (!place) return

          const isHovered = placeId === hoveredId
          data.marker.content = createMarkerContent(place.name, isHovered)

          if (isHovered && infoWindow && mapInstance) {
            infoWindow.setContent(`<div class="font-bold">${place.name}</div>`)
            infoWindow.open({ map: mapInstance, anchor: data.marker })
          } else if (!hoveredId) {
            infoWindow?.close()
          }
        })
      },
    ),
  )

  onMount(initMap)

  return (
    <div
      ref={mapContainer}
      class={props.class ?? 'w-full h-full rounded-sm'}
    />
  )
}
