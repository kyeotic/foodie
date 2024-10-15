import { createMemo, JSX } from 'solid-js'
import { createFormControl, createFormGroup } from 'solid-forms'
import { useNavigate } from '@solidjs/router'

import { useStores } from '../db/store'
import { H1, Button } from '../components'
import { TextInput } from '../components/Forms'
import { nonEmpty } from '../components/Forms/validators'
import { init } from './restaurant'
import { RESTAURANTS } from '../root/routes'
import Select, { SelectOption } from '../components/Forms/Select'

const validators = [nonEmpty]

export default function NewRestaurantPage(): JSX.Element {
  const { restaurants: store, cities } = useStores()
  const navigate = useNavigate()

  const availableCities = createMemo(() => {
    console.log('memo filter', cities.cities)
    return cities.cities.map((c) => ({ id: c.id, label: c.shortName }))
  })

  const form = createFormGroup({
    name: createFormControl('', { validators }),
    cityId: createFormControl<SelectOption>(availableCities()[0] ?? null, {
      validators,
    }),
  })

  async function submit(e: Event) {
    e.preventDefault()
    const name = form.value.name!
    const cityId = form.value.cityId?.id!

    const r = init({ name, cityId })

    // console.log('creating', r, form.controls.cityId.value)

    await store.create(r)

    navigate(RESTAURANTS)
  }

  return (
    <div class="p-8">
      <H1>New City</H1>
      <form onsubmit={submit}>
        <TextInput label="Name" control={form.controls.name} />
        <Select control={form.controls.cityId} options={availableCities()} />
        <Button type="submit" primary class="mt-2">
          Create
        </Button>
      </form>
    </div>
  )
}
