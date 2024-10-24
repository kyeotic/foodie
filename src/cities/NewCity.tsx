import { createEffect, JSX } from 'solid-js'
import { useStores } from '../db/store'
import { H1, Button } from '../components'
import { TextInput } from '../components/Forms'
import { createFormControl, createFormGroup } from 'solid-forms'
import { nonEmpty, nonNull } from '../components/Forms/validators'
import { init } from './city'
import { useNavigate } from '@solidjs/router'
import { CITIES } from '../root/routes'
import TeamSelect from '../teams/TeamSelect'

const validators = [nonEmpty]

export default function NewCityPage(): JSX.Element {
  const { cities: store, users } = useStores()
  const navigate = useNavigate()

  const form = createFormGroup({
    name: createFormControl('', { validators }),
    state: createFormControl('', { validators }),
    team: createFormControl(users.self?.defaultTeamId ?? null, {
      validators: nonNull,
    }),
    shortName: createFormControl('', { validators }),
  })

  // Handle self late-loading
  createEffect(() => {
    if (!users.self?.defaultTeamId) return
    form.controls.team.setValue(users.self?.defaultTeamId)
  })

  async function submit(e: Event) {
    e.preventDefault()
    const name = form.value.name!
    const state = form.value.state!
    const shortName = form.value.shortName!
    const teamId = form.value.team!

    await store.create(init({ name, state, shortName, teamId }))
    // console.log('submit', name, state, shortName, teamId)

    navigate(CITIES)
  }

  return (
    <div class="p-8">
      <H1>New City</H1>

      <form onsubmit={submit}>
        <TextInput label="Name" control={form.controls.name} />
        <TextInput label="State" control={form.controls.state} />
        <TextInput label="Nickname" control={form.controls.shortName} />
        <TeamSelect control={form.controls.team} />

        <Button type="submit" primary class="mt-2">
          Create
        </Button>
      </form>
    </div>
  )
}
