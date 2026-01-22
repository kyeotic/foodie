import { For, JSX, Accessor, createEffect, on } from 'solid-js'
import classnames from 'classnames'

export default function Table<T>(props: {
  data: T[]
  row: (row: T) => JSX.Element
  columns: string[]
  class?: string
  rowId?: (row: T) => string
  hoveredId?: Accessor<string | null>
  onHoverRow?: (id: string | null) => void
  scrollOnHover?: boolean
}): JSX.Element {
  const rowRefs = new Map<string, HTMLTableRowElement>()

  // Auto-scroll to hovered row when hoveredId changes externally
  createEffect(
    on(
      () => props.hoveredId?.(),
      (id) => {
        if (id && props.scrollOnHover) {
          const row = rowRefs.get(id)
          row?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
        }
      },
    ),
  )

  return (
    <div
      class={classnames(
        'relative overflow-x-auto overflow-y-auto shadow-md sm:rounded-lg',
        props.class,
      )}
    >
      <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
        <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400 sticky top-0">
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
              const id = props.rowId?.(row)
              const isHovered = () => id && props.hoveredId?.() === id
              return (
                <tr
                  ref={(el) => id && rowRefs.set(id, el)}
                  class={classnames(
                    'border-b transition-colors',
                    isHovered()
                      ? 'bg-green-100 dark:bg-green-900'
                      : 'bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-600',
                    'dark:border-gray-700',
                  )}
                  onMouseEnter={() => id && props.onHoverRow?.(id)}
                  onMouseLeave={() => props.onHoverRow?.(null)}
                >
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
