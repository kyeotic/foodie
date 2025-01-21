import { useNavigate, useParams } from '@solidjs/router'
import {
  batch,
  createMemo,
  createSignal,
  JSX,
  Match,
  Show,
  Switch,
} from 'solid-js'
import { useStores } from '../db/store'
import {
  Button,
  H1,
  H2,
  MapLink,
  Modal,
  ModalPanel,
  PageLoader,
} from '../components'
import Error404 from '../components/Error404'
import { GoogleMapPlace, Place } from './place'
import { createFormControl } from 'solid-forms'
import { PLACE } from '../root/routes'
import { nonEmpty } from '../components/Forms/validators'
import { TextInput } from '../components/Forms'
import TagSelect from '../tags/TagSelect'
import PlaceSelect from '../components/Maps/PlaceSelect'

export default function PlaceEditPage(): JSX.Element {
  const params = useParams()
  const { places: store } = useStores()

  const place = createMemo(() => {
    // get by id or name, to support clean urls
    const name = decodeURI(params.id)
    console.log('place id', name)
    return store.get(name) ?? store.getByName(name)
  })

  return (
    <Switch>
      <Match when={store.isLoading}>
        <PageLoader />
      </Match>
      <Match when={!place() && !store.isLoading}>
        <Error404 />
      </Match>
      <Match when={place()}>
        <PlaceEdit place={place()!} />
      </Match>
    </Switch>
  )
}

export function PlaceEdit(props: { place: Place }): JSX.Element {
  const { places: store } = useStores()
  const navigate = useNavigate()

  const [showName, setShowName] = createSignal<boolean>(false)
  const name = createFormControl(props.place.name, {
    validators: [nonEmpty],
  })

  function updateName(e: Event) {
    e.preventDefault()
    if (!name.isValid || !name.isTouched || name.value === props.place.name)
      return

    setShowName(false)
    const newName = name.value
    const oldName = props.place.name

    batch(() => {
      store.update({ ...props.place, name: newName }, () => {
        name.setValue(oldName)
        navigate(PLACE(oldName))
      })
      name.markTouched(false)
      navigate(PLACE(newName), { replace: true })
    })
  }

  function updateTags(newTags: string[]) {
    store.update({ ...props.place, tags: newTags })
  }

  function updatePlace(place: GoogleMapPlace) {
    store.update({ ...props.place, googleMapsPlace: place })
  }

  return (
    <div class="p-8">
      <H1 class="flex align-center">
        <span>{props.place.name}</span>
        <Button onclick={() => setShowName(true)} class="text-sm ml-4">
          <i class="fa-solid fa-edit" />
        </Button>
      </H1>

      <Show when={showName()}>
        <Modal onClose={() => setShowName(false)}>
          <ModalPanel>
            <form onSubmit={updateName}>
              <TextInput label="Name" control={name} />
              <Button type="submit" primary class="mt-2">
                Update
              </Button>
            </form>
          </ModalPanel>
        </Modal>
      </Show>

      <H2>Tags</H2>
      <TagSelect
        teamId={props.place.teamId}
        selected={props.place.tags}
        onChange={updateTags}
      />

      <PlaceSelect onChange={(p) => updatePlace(p)} />
      {props.place.googleMapsPlace!! && (
        <>
          <span class="block">
            {props.place.googleMapsPlace?.formattedAddress}
          </span>
          <MapLink
            google
            address={props.place.googleMapsPlace?.formattedAddress!}
          />
        </>
      )}
    </div>
  )
}
