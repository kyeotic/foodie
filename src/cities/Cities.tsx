import { For, JSX, Show } from 'solid-js'
import { useStores } from '../db/store'
import { A } from '@solidjs/router'
import { H1, buttonStyle, PageLoader, Toggle } from '../components'
import { CITIES_NEW, CITY } from '../root/routes'

export default function Cities(): JSX.Element {
  const { cities: store, users } = useStores()

  function setDefault(teamId: string, checked: boolean) {
    users.setDefaultCity(checked ? teamId : null)
  }

  return (
    <div>
      <H1>
        Cities{' '}
        <A
          href={CITIES_NEW}
          class={buttonStyle({ primary: true }) + ' text-base '}
        >
          Create
        </A>
      </H1>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="mt-4">
          <Show when={!store.cities.length}>
            <span class="mt-4">No Cities</span>
          </Show>
          <div class="relative overflow-x-auto shadow-md sm:rounded-lg">
            <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
              <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" class="px-6 py-3">
                    Name
                  </th>
                  <th scope="col" class="px-6 py-3">
                    Nickname
                  </th>
                  <th scope="col" class="px-6 py-3">
                    State
                  </th>
                  <th scope="col" class="px-6 py-3">
                    Default
                  </th>
                </tr>
              </thead>
              <tbody>
                <For each={store.cities}>
                  {(city) => {
                    return (
                      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                        <th
                          scope="row"
                          class="font-medium text-gray-900 whitespace-nowrap dark:text-white"
                        >
                          <A href={CITY(city.id)} class="block px-6 py-4 ">
                            {city.name}
                          </A>
                        </th>
                        <td>
                          <A href={CITY(city.id)} class="block px-6 py-4">
                            {city.shortName}
                          </A>
                        </td>
                        <td>
                          <A href={CITY(city.id)} class="block px-6 py-4">
                            {city.state}
                          </A>
                        </td>
                        <td>
                          <span class="block px-6 py-4">
                            <Toggle
                              isChecked={users.self?.defaultCityId === city.id}
                              onChange={(checked) =>
                                setDefault(city.id, checked)
                              }
                            />
                          </span>
                        </td>
                      </tr>
                    )
                  }}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </Show>
    </div>
  )
}
