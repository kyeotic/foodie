import { createEffect, JSX, mergeProps, Show, splitProps } from 'solid-js'
import { createFormControl, IFormControl } from 'solid-forms'
import { useStores } from '../data/stores'
import { Team } from './team'
import { Select, createOptions } from '@thisbeyond/solid-select'
import { Label } from '../components'
import { nonNull } from '../components/Forms/validators'

import '@thisbeyond/solid-select/style.css'

export function createTeamControl(
  initialId: string | null = null,
): IFormControl<string | null> {
  return createFormControl(initialId, { validators: [nonNull] })
}

export default function TeamSelect(
  props: JSX.InputHTMLAttributes<HTMLInputElement> & {
    label?: string
    control: IFormControl<string | null>
  },
): JSX.Element {
  const { teams: store, users } = useStores()

  // Handle user default late-loading
  createEffect(() => {
    if (!users.self?.profile.defaultTeamId || props.control.value) return
    props.control.setValue(users.self?.profile.defaultTeamId)
  })

  const [local, rest] = splitProps(
    mergeProps(
      {
        control: createFormControl(''),
        type: 'text',
        label: 'Team',
      },
      props,
    ),
    ['control', 'class', 'label', 'type', 'id'],
  )

  const selectProps = createOptions(() => store.teams, {
    // key: 'name',
    format: (item: Team, type) => {
      // console.log('formatting', type, item)
      return item?.name ?? ''
      // return type === 'value' ? item.label : item.label
      // return item.label
    },
  })

  return (
    <div class="mb-2">
      <Show when={local.label}>
        <Label for={local.id}>{local.label}</Label>
      </Show>
      <Select
        class="bg-gray-50 dark:bg-gray-700 dark:border-gray-600"
        onChange={(option: Team) => {
          props.control.setValue(option.id)
        }}
        initialValue={store.teams.find((t) => t.id === props.control.value)}
        {...selectProps}
      />
    </div>
  )
}
