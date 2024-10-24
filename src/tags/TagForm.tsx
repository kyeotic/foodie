import { createEffect, JSX, Show } from 'solid-js'
import { createFormGroup, createFormControl } from 'solid-forms'

import { Button } from '../components'
import { ColorPicker, TextInput } from '../components/Forms'
import { Tag, defaultTagColor, init } from './tag'
import { nonEmpty, nonNull } from '../components/Forms/validators'
import { useStores } from '../db/store'
import TeamSelect from '../teams/TeamSelect'

const validators = [nonEmpty]

export default function TagForm(props: {
  tag?: Tag
  onSubmit: (t: Tag) => void
  onDelete?: () => void
}): JSX.Element {
  const { users } = useStores()

  const form = createFormGroup({
    name: createFormControl('', { validators }),
    description: createFormControl('', { validators }),
    color: createFormControl(defaultTagColor, { validators }),
    team: createFormControl(users.self?.defaultTeamId ?? null, {
      validators: [nonNull],
    }),
  })

  // Handle self late-loading
  createEffect(() => {
    if (!users.self?.defaultTeamId) return
    form.controls.team.setValue(users.self?.defaultTeamId)
  })

  function reset() {
    form.setValue({
      name: props.tag?.name ?? '',
      description: props?.tag?.description ?? '',
      team: users.self?.defaultTeamId ?? null,
      color: props?.tag?.color ?? '',
    })
  }

  function submit(e: SubmitEvent) {
    e.preventDefault()
    if (!form.isValid) return

    props.onSubmit(
      init({
        ...props.tag,
        name: form.controls.name.value,
        description: form.controls.description.value,
        color: form.controls.color.value,
        teamId: form.controls.team.value!,
      }),
    )
    reset()
  }

  reset()

  return (
    <form onsubmit={submit}>
      <TextInput label="Name" control={form.controls.name} />
      <TextInput label="Description" control={form.controls.description} />
      <TeamSelect control={form.controls.team} />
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
