import { JSX, Show, createSignal, onMount } from 'solid-js'
import { MapContext, useMaps } from './api'
import { unwrap } from 'solid-js/store'
import { GoogleMapPlace } from '../../places/place'
import { bodyStyle } from '../Typography/font'

export default function PlaceSelect(props: {
  value?: string
  onChange: (val: GoogleMapPlace) => void
}): JSX.Element {
  const maps = useMaps()

  return (
    <>
      <Show when={maps.maps}>
        {(_) => <PlaceSelectInner ctx={maps} {...props} />}
      </Show>
    </>
  )
}

export function PlaceSelectInner(props: {
  ctx: MapContext
  value?: string
  onChange: (val: GoogleMapPlace) => void
}): JSX.Element {
  const cardRef = <div class="text-xl dark:border-white"></div>
  onMount(() => {
    // const map = new props.ctx.maps!.Map(mount as HTMLElement, {
    //   zoom: 12,
    //   center: { lat: 45.496911, lng: -122.7352906 },
    //   colorScheme: props.ctx.core?.ColorScheme.FOLLOW_SYSTEM,
    //   // mapTypeControl: false,
    //   // mapId: 'DEMO_MAP_ID',
    // })

    //@ts-ignore
    const placeAutocomplete = new props.ctx.places!.PlaceAutocompleteElement()
    placeAutocomplete.id = 'place-autocomplete-input'
    // console.log('pl', placeAutocomplete)

    const card = cardRef as HTMLElement

    card.appendChild(placeAutocomplete)
    // map.controls[google.maps.ControlPosition.TOP_LEFT].push(card)

    // Add the gmp-placeselect listener, and display the results on the map.
    //@ts-ignore
    placeAutocomplete.addEventListener('gmp-placeselect', async ({ place }) => {
      await place.fetchFields({
        fields: [
          'displayName',
          'formattedAddress',
          'location',
          'adrFormatAddress',
        ],
      })

      // If the place has a geometry, then present it on a map.
      // if (place.viewport) {
      //   map.fitBounds(place.viewport)
      // } else {
      //   map.setCenter(place.location)
      //   map.setZoom(17)
      // }

      // console.log('place', unwrap(place))
      props.onChange(unwrapPlace(place))
    })
  })

  return <div class={`${bodyStyle('mt-4')}`}>{cardRef}</div>
}

export function PlaceSelectInnerMap(props: {
  ctx: MapContext
  value?: string
  onChange: (val: GoogleMapPlace) => void
}): JSX.Element {
  const mount = <div class="h-full"></div>
  const cardRef = <div class="text-xl"></div>
  onMount(() => {
    const map = new props.ctx.maps!.Map(mount as HTMLElement, {
      zoom: 12,
      center: { lat: 45.496911, lng: -122.7352906 },
      colorScheme: props.ctx.core?.ColorScheme.FOLLOW_SYSTEM,
      mapTypeControl: false,
      mapId: 'DEMO_MAP_ID',
    })

    //@ts-ignore
    const placeAutocomplete = new props.ctx.places!.PlaceAutocompleteElement()
    placeAutocomplete.id = 'place-autocomplete-input'

    const card = cardRef as HTMLElement

    card.appendChild(placeAutocomplete)
    // map.controls[google.maps.ControlPosition.TOP_LEFT].push(card)

    // Create the marker and infowindow
    const marker = new google.maps.marker.AdvancedMarkerElement({
      map,
    })

    const infoWindow = new google.maps.InfoWindow({})

    // Add the gmp-placeselect listener, and display the results on the map.
    //@ts-ignore
    placeAutocomplete.addEventListener('gmp-placeselect', async ({ place }) => {
      await place.fetchFields({
        fields: [
          'displayName',
          'formattedAddress',
          'location',
          'adrFormatAddress',
        ],
      })

      // If the place has a geometry, then present it on a map.
      if (place.viewport) {
        map.fitBounds(place.viewport)
      } else {
        map.setCenter(place.location)
        map.setZoom(17)
      }

      // console.log('place', JSON)
      props.onChange(unwrapPlace(place))

      let content =
        '<div id="infowindow-content">' +
        '<span id="place-displayname" class="title">' +
        place.displayName +
        '</span><br />' +
        '<span id="place-address">' +
        place.formattedAddress +
        '</span>' +
        '</div>'

      updateInfoWindow(content, place.location)
      marker.position = place.location
    })

    // Helper function to create an info window.
    function updateInfoWindow(content: any, center: any) {
      infoWindow.setContent(content)
      infoWindow.setPosition(center)
      infoWindow.open({
        map,
        anchor: marker,
        shouldFocus: false,
      })
    }
  })

  return (
    <div class="h-screen mt-4">
      {cardRef}
      {mount}
    </div>
  )
}

function unwrapPlace(place: any): GoogleMapPlace {
  return {
    id: place.id,
    displayName: place.displayName,
    formattedAddress: place.formattedAddress,
    location: place.location,
  }
}
