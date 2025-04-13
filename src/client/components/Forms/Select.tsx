import { createFormControl, IFormControl } from 'solid-forms'
import { JSX, mergeProps, splitProps } from 'solid-js'
import { Select as LibSelect, createOptions } from '@thisbeyond/solid-select'

import '@thisbeyond/solid-select/style.css'

export type SelectOption = { id: string; label: string } | null

export default function Select(
  props: JSX.InputHTMLAttributes<HTMLInputElement> & {
    control?: IFormControl<SelectOption>
    options: Array<SelectOption>
    multiple?: boolean
    label?: string
    labelClass?: string
  },
): JSX.Element {
  let [local, rest] = splitProps(
    mergeProps(
      {
        control: createFormControl<SelectOption>(null),
        type: 'text',
        multiple: false,
      },
      props,
    ),
    ['control', 'class', 'label', 'labelClass', 'type', 'id', 'multiple'],
  )

  const selectProps = createOptions(() => props.options, {
    // key: 'name',
    format: (item: SelectOption, type) => {
      // console.log('formatting', type, item)
      return item?.label ?? ''
      // return type === 'value' ? item.label : item.label
      // return item.label
    },
  })

  return (
    <LibSelect
      onChange={(option: SelectOption) => {
        // console.log('selecting', option)
        local.control.setValue(option)
      }}
      multiple={props.multiple}
      initialValue={local.control.value}
      {...selectProps}
    />
  )
}
