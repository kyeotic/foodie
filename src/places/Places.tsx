import { For, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import { H1, buttonStyle, PageLoader, LabelItem, H2 } from '../components'
import { PLACE, PLACES_NEW } from '../root/routes'

export default function Places(): JSX.Element {
  const { places: store } = useStores()

  return (
    <div>
      <H1>Places</H1>
      <A href={PLACES_NEW} class={buttonStyle({ primary: true })}>
        Create New Place
      </A>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="flex">
          <Show when={!store.places.length}>
            <span class="mt-4">No Places</span>
          </Show>
          <div class="flex flex-col gap-4 mt-4">
            <For each={store.places}>
              {(p) => {
                console.log('places', p)
                return (
                  <A
                    href={PLACE(p.name)}
                    class="flex-auto flex flex-col items-center block max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow-md hover:bg-gray-100"
                  >
                    <H2>{p.name}</H2>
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
