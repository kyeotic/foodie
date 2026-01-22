import { createMemo, createSignal, JSX, Show } from 'solid-js'
import { useStores } from '../data/stores'
import { A } from '@solidjs/router'
import {
  PageLoader,
  Table,
  PageHeader,
  Rating,
  buttonStyle,
  Button,
  bodyStyle,
} from '../components'
import { PLACE, PLACES_NEW } from '../root/routes'
import Tags from '../tags/Tags'
import TagSelect from '../tags/TagSelect'
import { difference } from 'lodash'
import { createFormGroup } from 'solid-forms'
import CitySelect, { createCityControl } from '../cities/CitySelect'
import MapListView from '../components/Maps/MapListView'

export default function PlacesPage(): JSX.Element {
  const { places: store } = useStores()
  const [showFilters, setShowFilters] = createSignal(true)
  const [showMap, setShowMap] = createSignal(false)
  const [hoveredPlaceId, setHoveredPlaceId] = createSignal<string | null>(null)
  const form = createFormGroup({
    cityId: createCityControl(),
  })
  const [filterTags, setTags] = createSignal<string[]>([])

  const places = createMemo(() => {
    const inCity = store.places.filter((p) => p.cityId == form.value.cityId)
    return filterTags().length === 0
      ? inCity
      : inCity.filter((p) => difference(filterTags(), p.tags).length === 0)
  })

  return (
    <div class="h-full flex flex-col overflow-hidden">
      <PageHeader
        title="Places"
        action={
          <div class="flex gap-4">
            <div class="self-center">
              <CitySelect control={form.controls.cityId} label={null} />
            </div>
            <Button onclick={() => setShowFilters(!showFilters())}>
              {showFilters() ? 'Hide' : 'Show'} Filters
            </Button>
            <Button onclick={() => setShowMap(!showMap())}>
              {showMap() ? 'Hide' : 'Show'} Map
            </Button>
            <A href={PLACES_NEW} class={buttonStyle({ primary: true })}>
              New <i class="fa-solid fa-plus" />
            </A>
          </div>
        }
      />

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="flex-1 flex flex-col min-h-0 overflow-hidden">
          <Show when={!store.places.length}>
            <span class={bodyStyle('mt-4')}>No Places</span>
          </Show>
          <Show when={showFilters()}>
            <div class="flex-shrink-0 overflow-y-auto pb-4">
              <TagSelect selected={filterTags()} onChange={setTags} />
            </div>
          </Show>
          <div
            class="flex-1 min-h-0 gap-4 overflow-hidden"
            style={{
              display: 'grid',
              'grid-template-rows': showMap() ? '1fr 1fr' : '1fr',
            }}
          >
            <MapListView
              places={places()}
              isOpen={showMap}
              hoveredPlaceId={hoveredPlaceId}
              onHoverPlace={setHoveredPlaceId}
              class="min-h-0 h-full"
            />
            <Table
              class="min-h-0 h-full"
              data={places()}
              columns={['Name', 'Rating', 'Tags']}
              rowId={(p) => p.id}
              hoveredId={hoveredPlaceId}
              onHoverRow={setHoveredPlaceId}
              scrollOnHover
              row={(p) => (
                <>
                  <th
                    scope="row"
                    class="font-medium text-gray-900 whitespace-nowrap dark:text-white"
                  >
                    <A href={PLACE(p.name)} class="block px-6 py-4 ">
                      {p.name}
                    </A>
                  </th>
                  <td>
                    <span class="block px-6 py-4">
                      <Rating value={p.rating} />
                    </span>
                  </td>
                  <td>
                    <span class="block px-6 py-4">
                      <Tags ids={p.tags} />
                    </span>
                  </td>
                </>
              )}
            />
          </div>
        </div>
      </Show>
    </div>
  )
}
