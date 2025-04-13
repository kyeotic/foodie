import { createSignal, For, JSX, Show } from 'solid-js'
import { A } from '@solidjs/router'

import { useStores } from '../data/stores'
import {
  H1,
  Button,
  Modal,
  ModalPanel,
  PageLoader,
  Toggle,
  Table,
  PageHeader,
} from '../components'
import { createFormControl } from 'solid-forms'
import { nonEmpty } from '../components/Forms/validators'
import { TextInput } from '../components/Forms'
import { TEAM } from '../root/routes'
import { Team } from './team'

export default function Teams(): JSX.Element {
  const { teams: store, users } = useStores()

  const [showModal, setModal] = createSignal(false)

  function create(name: string) {
    setModal(false)
    store.create(name)
  }

  return (
    <div>
      <PageHeader
        title="Teams"
        action={
          <span>
            <Button primary onclick={() => setModal(true)}>
              New <i class="fa-solid fa-plus" />
            </Button>
          </span>
        }
      />

      <Show when={showModal()}>
        <Modal onClose={() => setModal(false)}>
          <ModalPanel>
            <AddTeamForm onSubmit={create} />
          </ModalPanel>
        </Modal>
      </Show>

      <Show when={!store.isLoading} fallback={<PageLoader />}>
        <div>
          <Show when={!store.teams.length}>
            <span class="mt-4">No Teams</span>
          </Show>
          <Table
            data={store.teams}
            columns={['Team', 'Owner', 'Default']}
            row={Row}
          />
        </div>
      </Show>
    </div>
  )
}

function Row(team: Team): JSX.Element {
  const { users } = useStores()

  function setDefaultTeam(teamId: string, checked: boolean) {
    users.setDefaultTeam(checked ? teamId : null)
  }

  return (
    <>
      <th
        scope="row"
        class="font-medium text-gray-900 whitespace-nowrap dark:text-white"
      >
        <A href={TEAM(team.id)} class="block px-6 py-4 ">
          {team.name}
        </A>
      </th>
      <td>
        <A href={TEAM(team.id)} class="block px-6 py-4">
          {team.ownerUsername}
        </A>
      </td>
      <td>
        <span class="block px-6 py-4">
          <Toggle
            isChecked={users.self?.profile.defaultTeamId === team.id}
            onChange={(checked) => setDefaultTeam(team.id, checked)}
          />
        </span>
      </td>
    </>
  )
}

const validators = [nonEmpty]

function AddTeamForm(props: { onSubmit: (name: string) => void }): JSX.Element {
  const name = createFormControl('', { validators })
  function submit(e: Event) {
    e.preventDefault()
    props.onSubmit(name.value)
    name.setValue('')
  }
  return (
    <form onsubmit={submit}>
      <TextInput label="Name" control={name} />
      <Button type="submit" primary>
        Create
      </Button>
    </form>
  )
}
