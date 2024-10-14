import { For, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import { H1, buttonStyle, PageLoader, LabelItem } from '../components'
import { RESTAURANT, RESTAURANTS_NEW } from '../root/routes'

export default function Restaurants(): JSX.Element {
  const { restaurants: store } = useStores()

  return (
    <div>
      <H1>Restaurants</H1>
      <A href={RESTAURANTS_NEW} class={buttonStyle({ primary: true })}>
        Create New Restaurant
      </A>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="flex">
          <Show when={!store.restaurants.length}>
            <span class="mt-4">No Restaurants</span>
          </Show>
          <div class="flex flex-col gap-4 mt-4">
            <For each={store.restaurants}>
              {(r) => {
                return (
                  <A
                    href={RESTAURANT(r.id)}
                    class="flex-auto flex flex-col items-center block max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow-md hover:bg-gray-100"
                  >
                    <LabelItem label="Name" text={r.name} />
                    <LabelItem label="City" text={r.cityId} />
                  </A>
                )
              }}
            </For>
          </div>
        </div>
      </Show>
    </div>
  )
}
