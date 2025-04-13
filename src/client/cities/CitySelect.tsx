import { createEffect, JSX, mergeProps, Show, splitProps } from 'solid-js'
import { createFormControl, IFormControl } from 'solid-forms'
import { useStores } from '../data/stores'
import { City } from './city'
import { Select, createOptions } from '@thisbeyond/solid-select'
import { Label } from '../components'
import { nonNull } from '../components/Forms/validators'

import '@thisbeyond/solid-select/style.css'

export function createCityControl(
  initialId: string | null = null,
): IFormControl<string | null> {
  return createFormControl(initialId, { validators: [nonNull] })
}

export default function CitySelect(
  props: JSX.InputHTMLAttributes<HTMLInputElement> & {
    label?: string | null
    control: IFormControl<string | null>
    class?: string
  },
): JSX.Element {
  const { cities: store, users } = useStores()

  // Handle user default late-loading
  createEffect(() => {
    if (!users.self?.profile.defaultCityId || props.control.value) return
    props.control.setValue(users.self?.profile.defaultCityId)
  })

  const [local, rest] = splitProps(
    mergeProps(
      {
        control: createFormControl(''),
        type: 'text',
        label: 'City',
        class: 'mb-2',
      },
      props,
    ),
    ['control', 'class', 'label', 'type', 'id'],
  )

  const selectProps = createOptions(() => store.cities, {
    // key: 'name',
    format: (item: City, type) => {
      // console.log('formatting', type, item)
      return item?.shortName ?? ''
      // return type === 'value' ? item.label : item.label
      // return item.label
    },
  })

  return (
    <div class={local.class}>
      <Show when={local.label}>
        <Label for={local.id}>{local.label}</Label>
      </Show>
      <Select
        onChange={(option: City) => {
          props.control.setValue(option.id)
        }}
        initialValue={store.cities.find((t) => t.id === props.control.value)}
        {...selectProps}
      />
    </div>
  )
}
