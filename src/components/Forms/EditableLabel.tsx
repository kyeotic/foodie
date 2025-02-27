import {
  Show,
  mergeProps,
  splitProps,
  For,
  type JSX,
  createSignal,
  Switch,
  Match,
} from 'solid-js'
import { createFormControl, type IFormControl } from 'solid-forms'

import Label from '../Label/Label'
import TextInput from './TextInput'
import IconButton from '../Button/IconButton'

export default function EditableLabel(
  props: JSX.InputHTMLAttributes<HTMLInputElement> & {
    control?: IFormControl<string>
    label?: string
    labelClass?: string
  },
): JSX.Element {
  // here we provide a default form control in case the user doesn't supply one

  const [local, rest] = splitProps(
    mergeProps({ control: createFormControl(''), type: 'text' }, props),
    ['control', 'class', 'label', 'labelClass', 'type', 'id'],
  )

  const [isEditing, setEditing] = createSignal(false)
  function toggleEditing() {
    setEditing(!isEditing())
  }

  return (
    <div
      class="mb-2"
      classList={{
        'is-invalid': !!local.control.errors,
        'is-touched': local.control.isTouched,
        'is-required': local.control.isRequired,
      }}
    >
      <Switch>
        <Match when={isEditing()}>
          <TextInput control={local.control} />
        </Match>
        <Match when={!isEditing()}>{local.control.value}</Match>
      </Switch>
      <IconButton icon="fa-edit" onclick={toggleEditing} />
    </div>
  )
}
