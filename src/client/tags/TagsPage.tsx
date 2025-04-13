import { batch, createSignal, For, JSX, Show } from 'solid-js'
import { useStores } from '../data/stores'
import {
  H1,
  PageLoader,
  LabelItem,
  Swatch,
  Modal,
  ModalPanel,
  Button,
  PageHeader,
  Text,
  bodyStyle,
} from '../components'
import { Tag } from './tag'
import TagForm from './TagForm'

export default function TagsPage(): JSX.Element {
  const { tags: store } = useStores()
  const [showModal, setModal] = createSignal(false)
  const [selectedTag, setSelectedTag] = createSignal<Tag | null>(null)

  function addSubmit(newTag: Tag) {
    store.create(newTag)
    close()
  }

  function update(tag: Tag) {
    store.update(tag)
    setModal(false)
  }

  function select(tag: Tag) {
    batch(() => {
      setModal(true)
      setSelectedTag(tag)
    })
  }

  function showCreate() {
    batch(() => {
      setModal(true)
      setSelectedTag(null)
    })
  }

  function close() {
    batch(() => {
      setModal(false)
      setSelectedTag(null)
    })
  }

  function onDelete() {
    const tag = selectedTag()
    close()
    if (!tag) return
    store.delete(tag.id)
  }

  return (
    <div>
      <PageHeader
        title="Tags"
        action={
          <span class="text-base">
            <Button primary onclick={showCreate}>
              Create
            </Button>
          </span>
        }
      />

      <Show when={showModal() && selectedTag()}>
        <Modal onClose={close}>
          <ModalPanel>
            <TagForm
              tag={selectedTag()!}
              onSubmit={update}
              onDelete={onDelete}
            />
          </ModalPanel>
        </Modal>
      </Show>

      <Show when={showModal() && !selectedTag()}>
        <Modal onClose={close}>
          <ModalPanel>
            <TagForm onSubmit={addSubmit} />
          </ModalPanel>
        </Modal>
      </Show>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div class="flex">
          <Show when={!store.tags.length}>
            <span class={bodyStyle('mt-4')}>No Tags</span>
          </Show>
          <div class="grid grid-cols-[repeat(auto-fit,minmax(8em,1fr))] w-full gap-4 mt-4">
            <For each={store.tags}>
              {(tag) => {
                return (
                  <div
                    class="flex gap-2 items-center border-solid border-2 p-2 rounded-lg shadow-lg cursor-pointer"
                    style={{ 'border-color': tag.color }}
                    onclick={[select, tag]}
                  >
                    <Swatch color={tag.color} />
                    <Text class="text-l">{tag.name}</Text>
                  </div>
                )
              }}
            </For>
          </div>
        </div>
      </Show>
    </div>
  )
}
