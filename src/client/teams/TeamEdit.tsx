import {
  createEffect,
  createMemo,
  createSignal,
  For,
  JSX,
  Match,
  Show,
  Switch,
  untrack,
} from 'solid-js'
import { useNavigate, useParams } from '@solidjs/router'
import { Button, H1, H2, Modal, ModalPanel, PageLoader } from '../components'
import Error404 from '../components/Error404'
import { Team, TeamMember } from './team'
import { createFormControl } from 'solid-forms'
import { nonEmpty } from '../components/Forms/validators'
import { TextInput } from '../components/Forms'
import { TeamWithMembers } from './store'
import { useStores } from '../data/stores'

export default function TeamEditPage(): JSX.Element {
  const params = useParams()
  const { teams: store } = useStores()

  createEffect(() => {
    // console.log('team loading', store.isLoading, params.id)
    if (store.isLoading) return
    store.setTeam(params.id)
  })

  const team = store.selectedTeam

  const isLoading = createMemo(() => store.isLoading || team.loading)

  return (
    <Switch>
      <Match when={isLoading()}>
        <PageLoader />
      </Match>
      <Match when={!team() && !team.loading}>
        <Error404 />
      </Match>
      <Match when={team()}>
        <TeamEdit team={team()!} />
      </Match>
    </Switch>
  )
}

export function TeamEdit(props: { team: TeamWithMembers }): JSX.Element {
  const { teams: store } = useStores()
  const [showName, setShowName] = createSignal<boolean>(false)
  const name = createFormControl('', { validators: [nonEmpty] })

  const [showMember, setShowMember] = createSignal<boolean>(false)
  const memberName = createFormControl('', { validators: [nonEmpty] })

  // Keep name synced
  createEffect(() => {
    const teamName = props.team.name
    untrack(() => name.setValue(teamName))
  })

  function updateName(e: Event) {
    e.preventDefault()
    store.update({ ...props.team, name: name.value })
    setShowName(false)
  }

  function remove(memberId: string) {
    store.removeMember(props.team.id, memberId)
  }

  function addMember(e: Event) {
    e.preventDefault()
    store.addMember(props.team.id, memberName.value)
    setShowMember(false)
  }

  return (
    <div>
      <H1 class="flex align-center">
        <span>{props.team.name}</span>
        <Button onclick={() => setShowName(true)} class="text-sm ml-4">
          <i class="fa-solid fa-edit" />
        </Button>
        <Button onclick={() => setShowMember(true)} class="text-sm ml-4">
          <i class="fa-solid fa-add" />
        </Button>
      </H1>

      <Show when={showName()}>
        <Modal onClose={() => setShowName(false)}>
          <ModalPanel>
            <form onSubmit={updateName}>
              <TextInput label="Team Name" control={name} />
              <Button type="submit" primary class="mt-2">
                Update
              </Button>
            </form>
          </ModalPanel>
        </Modal>
      </Show>

      <Show when={showMember()}>
        <Modal onClose={() => setShowMember(false)}>
          <ModalPanel>
            <form onSubmit={addMember}>
              <TextInput label="Username" control={memberName} />
              <Button type="submit" primary class="mt-2">
                Add to Team
              </Button>
            </form>
          </ModalPanel>
        </Modal>
      </Show>

      <div class="relative overflow-x-auto shadow-md sm:rounded-lg">
        <table class="w-full text-sm text-left rtl:text-right text-gray-500 dark:text-gray-400">
          <thead class="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
            <tr>
              <th scope="col" class="px-6 py-3">
                Username
              </th>
              <th scope="col" class="px-6 py-3">
                <span class="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <For each={props.team.members}>
              {(member: TeamMember) => {
                return (
                  <tr class="bg-white border-b dark:bg-gray-800 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600">
                    <th
                      scope="row"
                      class="font-medium text-gray-900 whitespace-nowrap dark:text-white px-6 py-4"
                    >
                      {member.username}
                    </th>
                    <td>
                      <Show when={member.userId !== props.team.ownerId}>
                        <Button
                          danger
                          class="text-red"
                          onclick={[remove, member.userId]}
                        >
                          <i class="fa-solid fa-remove" />
                        </Button>
                      </Show>
                    </td>
                  </tr>
                )
              }}
            </For>
          </tbody>
        </table>
      </div>
    </div>
  )
}
