import { JSX } from 'solid-js'
import { useStores } from '../db/store'
import { H1, Button } from '../components'
import { TextInput } from '../components/Forms'
import { createFormControl, createFormGroup } from 'solid-forms'
import { nonEmpty } from '../components/Forms/validators'
import { init } from './city'
import { useNavigate } from '@solidjs/router'
import { CITIES } from '../root/routes'

const validators = [nonEmpty]

export default function NewCityPage(): JSX.Element {
  const { cities: store } = useStores()
  const navigate = useNavigate()

  const form = createFormGroup({
    name: createFormControl('', { validators }),
    state: createFormControl('', { validators }),
    shortName: createFormControl('', { validators }),
  })

  async function submit(e: Event) {
    e.preventDefault()
    const name = form.value.name!
    const state = form.value.state!
    const shortName = form.value.shortName!

    await store.create(init({ name, state, shortName }))

    navigate(CITIES)
  }

  return (
    <div class="p-8">
      <H1>New City</H1>

      <form onsubmit={submit}>
        <TextInput label="Name" control={form.controls.name} />
        <TextInput label="State" control={form.controls.state} />
        <TextInput label="Short Name" control={form.controls.shortName} />

        <Button type="submit" primary class="mt-2">
          Create
        </Button>
      </form>
    </div>
  )
}
