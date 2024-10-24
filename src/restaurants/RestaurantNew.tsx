import { createMemo, JSX } from 'solid-js'
import { createFormControl, createFormGroup } from 'solid-forms'
import { useNavigate } from '@solidjs/router'

import { useStores } from '../db/store'
import { H1, Button } from '../components'
import { TextInput } from '../components/Forms'
import { nonEmpty } from '../components/Forms/validators'
import { init } from './restaurant'
import { RESTAURANT } from '../root/routes'
import CitySelect, { createCityControl } from '../cities/CitySelect'
import TeamSelect, { createTeamControl } from '../teams/TeamSelect'

const validators = [nonEmpty]

export default function NewRestaurantPage(): JSX.Element {
  const { restaurants: store, cities } = useStores()
  const navigate = useNavigate()

  const form = createFormGroup({
    name: createFormControl('', { validators }),
    cityId: createCityControl(),
    teamId: createTeamControl(),
  })

  async function submit(e: Event) {
    e.preventDefault()

    if (!form.isValid) return

    const name = form.value.name!
    const cityId = form.value.cityId!
    const teamId = form.value.teamId!

    const r = init({ name, cityId, teamId })

    // console.log('creating', r, form.controls.cityId.value)

    await store.create(r)

    navigate(RESTAURANT(r.id))
  }

  return (
    <div class="p-8">
      <H1>New Restaurant</H1>
      <form onsubmit={submit}>
        <TextInput label="Name" control={form.controls.name} />
        <CitySelect control={form.controls.cityId} />
        <TeamSelect control={form.controls.teamId} />
        <Button type="submit" primary class="mt-2">
          Create
        </Button>
      </form>
    </div>
  )
}
