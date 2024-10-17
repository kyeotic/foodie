import { JSX, Show } from 'solid-js'
import { createFormGroup, createFormControl } from 'solid-forms'

import { Button } from '../components'
import { ColorPicker, TextInput } from '../components/Forms'
import { Tag, defaultTagColor, init } from './tag'
import { nonEmpty } from '../components/Forms/validators'

const validators = [nonEmpty]

export default function TagForm(props: {
  tag?: Tag
  onSubmit: (t: Tag) => void
  onDelete?: () => void
}): JSX.Element {
  const form = createFormGroup({
    name: createFormControl('', { validators }),
    description: createFormControl('', { validators }),
    color: createFormControl(defaultTagColor, { validators }),
  })

  function reset() {
    form.setValue({
      name: props.tag?.name ?? '',
      description: props?.tag?.description ?? '',
      color: props?.tag?.color ?? '',
    })
  }

  function submit(e: SubmitEvent) {
    e.preventDefault()

    props.onSubmit(
      init({
        ...props.tag,
        name: form.controls.name.value,
        description: form.controls.description.value,
        color: form.controls.color.value,
      }),
    )
    reset()
  }

  reset()

  return (
    <form onsubmit={submit}>
      <TextInput label="Name" control={form.controls.name} />
      <TextInput label="Description" control={form.controls.description} />
      <ColorPicker control={form.controls.color} />
      <div class="flex justify-between align-start mt-2">
        <Button type="submit" primary>
          {props.tag?.id ? 'Update' : 'Create'}
        </Button>
        <Show when={props.tag}>
          <Button danger onclick={() => props.onDelete?.()}>
            Delete
          </Button>
        </Show>
      </div>
    </form>
  )
}
