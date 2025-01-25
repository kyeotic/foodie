import { createMemo, createSignal, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import {
  PageLoader,
  Table,
  PageHeader,
  Rating,
  buttonStyle,
  Button,
} from '../components'
import { PLACE, PLACES_NEW } from '../root/routes'
import Tags from '../tags/Tags'
import TagSelect from '../tags/TagSelect'
import { difference } from 'lodash'

export default function PlacesPage(): JSX.Element {
  const { places: store } = useStores()
  const [showFilters, setShowFilters] = createSignal(false)
  const [filterTags, setTags] = createSignal<string[]>([])

  const places = createMemo(() =>
    filterTags().length === 0
      ? store.places
      : store.places.filter(
          (p) => difference(filterTags(), p.tags).length === 0,
        ),
  )

  return (
    <div>
      <PageHeader
        title="Places"
        action={
          <div class="flex gap-4">
            <Button onclick={() => setShowFilters(!showFilters())}>
              {showFilters() ? 'Hide' : 'Show'} Filters
            </Button>
            <A href={PLACES_NEW} class={buttonStyle({ primary: true })}>
              New <i class="fa-solid fa-plus" />
            </A>
          </div>
        }
      />

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div>
          <Show when={!store.places.length}>
            <span class="mt-4">No Places</span>
          </Show>
          <Show when={showFilters()}>
            <div class="mb-4">
              <TagSelect selected={filterTags()} onChange={setTags} />
            </div>
          </Show>
          <Table
            data={places()}
            columns={['Name', 'Rating', 'Tags']}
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
      </Show>
    </div>
  )
}
