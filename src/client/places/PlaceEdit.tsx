import { useNavigate, useParams } from '@solidjs/router'
import {
  batch,
  createEffect,
  createMemo,
  createSignal,
  JSX,
  Match,
  Show,
  Switch,
  untrack,
} from 'solid-js'
import { useStores } from '../data/stores'
import {
  Button,
  H1,
  H2,
  MapLink,
  Modal,
  ModalPanel,
  PageLoader,
  Text,
} from '../components'
import Error404 from '../components/Error404'
import { GoogleMapPlace, Place } from './place'
import { createFormControl } from 'solid-forms'
import { PLACE, PLACES } from '../root/routes'
import { nonEmpty } from '../components/Forms/validators'
import { TextInput, EditableLabel } from '../components/Forms'
import TagSelect from '../tags/TagSelect'
import PlaceSelect from '../components/Maps/PlaceSelect'
import MapView from '../components/Maps/MapView'
import RatingControl from '../components/Forms/Rating'
import { confirm } from '../util/functions'

export default function PlaceEditPage(): JSX.Element {
  const params = useParams()
  const { places: store } = useStores()

  const place = createMemo(() => {
    // get by id or name, to support clean urls
    const name = decodeURI(params.id)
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
  const rating = createFormControl(props.place.rating, {
    validators: [],
  })
  const url = createFormControl(props.place.url, { validators: [] })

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

  function update<Field extends keyof Place, Val extends Place[Field]>(
    field: Field,
    value: Val,
  ) {
    // console.log('updating', field, value)
    untrack(() => store.update({ ...props.place, [field]: value }))
  }

  createEffect(() => {
    const newRating = rating.value
    // console.log('new rating', rating.value)
    untrack(() => store.update({ ...props.place, rating: newRating }))
  })

  function deletePlace() {
    confirm(`Delete ${props.place.name}?`, () => {
      store.delete(props.place.id).then(() => {
        navigate(PLACES)
      })
    }).catch((e) => console.error('delete place failed', e))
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

      <PlaceSelect onChange={(p) => update('googleMapsPlace', p)} />
      {props.place.googleMapsPlace!! && (
        <div class="mb-4 mt-2">
          <MapLink
            google
            label={props.place.googleMapsPlace?.formattedAddress}
            address={props.place.googleMapsPlace?.formattedAddress!}
          />
          <MapView place={props.place.googleMapsPlace} />
        </div>
      )}
      <EditableLabel
        control={url}
        label="URL"
        onUpdate={(v) => update('url', v)}
      />
      <RatingControl control={rating} label="Rating" />
      <TagSelect
        selected={props.place.tags}
        onChange={(t) => update('tags', t)}
      />

      <Button danger onclick={deletePlace} class="mt-4">
        Delete
      </Button>
    </div>
  )
}
