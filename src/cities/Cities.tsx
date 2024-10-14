import { For, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import { H1, buttonStyle, PageLoader, LabelItem } from '../components'
import { CITIES_NEW, CITY } from '../root/routes'

export default function Cities(): JSX.Element {
  const { cities: store } = useStores()

  return (
    <div>
      <H1>Cities</H1>
      <A href={CITIES_NEW} class={buttonStyle({ primary: true })}>
        Create New City
      </A>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="flex">
          <Show when={!store.cities.length}>
            <span class="mt-4">No Cities</span>
          </Show>
          <div class="flex flex-col gap-4 mt-4">
            <For each={store.cities}>
              {(city) => {
                return (
                  <A
                    href={CITY(city.id)}
                    class="flex-auto flex flex-col items-center block max-w-sm p-6 bg-white border border-gray-200 rounded-lg shadow-md hover:bg-gray-100"
                  >
                    <LabelItem label="Name" text={city.name} />
                    <LabelItem label="Short" text={city.shortName} />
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
