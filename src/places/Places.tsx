import { For, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import {
  H1,
  buttonStyle,
  PageLoader,
  LabelItem,
  H2,
  Button,
  Table,
  PageHeader,
} from '../components'
import { PLACE, PLACES_NEW } from '../root/routes'

export default function Places(): JSX.Element {
  const { places: store, tags } = useStores()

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
            columns={['Name', 'Tags']}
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
                    {tags.namesById(p.tags).join(', ')}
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
