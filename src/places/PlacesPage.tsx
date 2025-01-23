import { JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import { PageLoader, Table, PageHeader, Rating } from '../components'
import { PLACE, PLACES_NEW } from '../root/routes'
import Tags from '../tags/Tags'

export default function PlacesPage(): JSX.Element {
  const { places: store } = useStores()

  return (
    <div>
      <PageHeader title="Places" actionHref={PLACES_NEW} />

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div>
          <Show when={!store.places.length}>
            <span class="mt-4">No Places</span>
          </Show>
          <Table
            data={store.places}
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
