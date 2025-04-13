import { For, JSX, Show } from 'solid-js'
import { useStores } from '../data/stores'
import { bodyStyle, Swatch, Toggle } from '../components'
import { without } from 'lodash'

export default function TagSelect(props: {
  // teamId: string
  selected?: string[]
  onChange?: (tags: string[]) => void
}): JSX.Element {
  const { tags: store } = useStores()

  function toggle(tagId: string, checked: boolean) {
    const selected = props.selected ?? []
    props.onChange?.(
      checked ? selected?.concat(tagId) : without(selected, tagId),
    )
  }

  return (
    <div class="flex">
      <Show when={!store.tags.length}>
        <span class={bodyStyle('mt-4')}>No Tags</span>
      </Show>
      <div class="grid grid-cols-[repeat(auto-fit,minmax(10em,1fr))] gap-4 mt-4 w-full">
        <For each={store.tags}>
          {(tag) => {
            return (
              <div
                class="flex gap-2 items-center border-solid border-2 p-2 rounded-lg shadow-lg"
                style={{ 'border-color': tag.color }}
                // onclick={() =>
                //   toggle(tag.id, !(props.selected?.includes(tag.id) ?? false))
                // }
              >
                <Swatch color={tag.color} />
                {/* <span class="text-l">{tag.name}</span> */}
                <Toggle
                  label={tag.name}
                  isChecked={props.selected?.includes(tag.id) ?? false}
                  onChange={(checked) => toggle(tag.id, checked)}
                />
              </div>
            )
          }}
        </For>
      </div>
    </div>
  )
}
