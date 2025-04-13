import { For, JSX } from 'solid-js'

export default function Table<T>(props: {
  data: T[]
  row: (row: T) => JSX.Element
  columns: string[]
}): JSX.Element {
  return (
    <div class="relative overflow-x-auto shadow-md sm:rounded-lg">
      <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
          <tr>
            <For each={props.columns}>
              {(column) => (
                <th scope="col" class="px-6 py-3">
                  {column}
                </th>
              )}
            </For>
          </tr>
        </thead>
        <tbody>
          <For each={props.data}>
            {(row) => {
              return (
                <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                  {props.row(row)}
                </tr>
              )
            }}
          </For>
        </tbody>
      </table>
    </div>
  )
}
