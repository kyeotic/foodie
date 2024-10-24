import { createSignal, For, JSX, Show } from 'solid-js'
import { A } from '@solidjs/router'

import { useStores } from '../db/store'
import {
  H1,
  Button,
  Modal,
  ModalPanel,
  PageLoader,
  Toggle,
} from '../components'
import { createFormControl } from 'solid-forms'
import { nonEmpty } from '../components/Forms/validators'
import { TextInput } from '../components/Forms'
import { TEAM } from '../root/routes'

export default function Teams(): JSX.Element {
  const { teams: store, users } = useStores()

  const [showModal, setModal] = createSignal(false)

  function create(name: string) {
    setModal(false)
    store.create(name)
  }

  function setDefaultTeam(teamId: string, checked: boolean) {
    users.setDefaultTeam(checked ? teamId : null)
  }

  return (
    <div>
      <H1>
        Teams{' '}
        <span class="text-base">
          <Button primary onclick={() => setModal(true)}>
            Create
          </Button>
        </span>
      </H1>

      <Show when={showModal()}>
        <Modal onClose={close}>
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
          <div class="relative overflow-x-auto shadow-md sm:rounded-lg">
            <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
              <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                <tr>
                  <th scope="col" class="px-6 py-3">
                    Team
                  </th>
                  <th scope="col" class="px-6 py-3">
                    Owner
                  </th>
                  <th scope="col" class="px-6 py-3">
                    Default
                  </th>
                </tr>
              </thead>
              <tbody>
                <For each={store.teams}>
                  {(team) => {
                    return (
                      <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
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
                              isChecked={users.self?.defaultTeamId === team.id}
                              onChange={(checked) =>
                                setDefaultTeam(team.id, checked)
                              }
                            />
                          </span>
                        </td>
                      </tr>
                    )
                  }}
                </For>
              </tbody>
            </table>
          </div>
        </div>
      </Show>
    </div>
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
