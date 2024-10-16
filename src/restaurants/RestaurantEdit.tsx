import { useNavigate, useParams } from '@solidjs/router'
import {
  batch,
  createEffect,
  createMemo,
  createRenderEffect,
  JSX,
  Match,
  Switch,
} from 'solid-js'
import { useStores } from '../db/store'
import { Button, H1, PageLoader } from '../components'
import Error404 from '../components/Error404'
import { Restaurant } from './restaurant'
import { createFormControl, createFormGroup } from 'solid-forms'
import { RESTAURANT } from '../root/routes'
import { nonEmpty } from '../components/Forms/validators'
import { formNoop, TextInput } from '../components/Forms'
import Select from '../components/Forms/Select'
import { unwrap } from 'solid-js/store'

export default function RestaurantEditPage(): JSX.Element {
  const navigate = useNavigate()
  const params = useParams()
  const { restaurants: store } = useStores()

  createEffect(() => {
    // redirect to lowercase URL if id is not already lower
    if (params.id && params.id.toLocaleLowerCase() !== params.id) {
      navigate(RESTAURANT(params.id))
    }
  })

  const restaurant = createMemo(() => {
    // get by id or name, to support clean urls
    return store.get(params.id) ?? store.getByName(params.id)
  })

  return (
    <Switch>
      <Match when={store.isLoading}>
        <PageLoader />
      </Match>
      <Match when={!restaurant() && !store.isLoading}>
        <Error404 />
      </Match>
      <Match when={restaurant()}>
        <RestaurantEdit restaurant={restaurant()!} />
      </Match>
    </Switch>
  )
}

export function RestaurantEdit(props: { restaurant: Restaurant }): JSX.Element {
  const { restaurants: store } = useStores()
  const navigate = useNavigate()

  const form = createFormGroup({
    name: createFormControl(props.restaurant.name, { validators: nonEmpty }),
  })

  // Keep name in sync
  createRenderEffect(() => {
    const name = form.controls.name.value
    const touched = form.controls.name.isTouched
    // skip update if
    if (!form.isValid || !touched || name === props.restaurant.name) return
    const oldName = unwrap(props.restaurant.name)

    batch(() => {
      store.updateSync({ ...props.restaurant, name }, () => {
        form.controls.name.setValue(oldName)
        navigate(RESTAURANT(oldName))
      })
      form.controls.name.markTouched(false)
      navigate(RESTAURANT(name), { replace: true })
    })

    // TODO - this causes a flash-404 while the update resolves async
    //        find a way to stop the error from showing while this loads
    // store
    //   .update({ ...props.restaurant, name })
    //   .then(() => {
    //     form.controls.name.markTouched(false)
    //     navigate(RESTAURANT(name), { replace: true })
    //   })
    //   .catch((e) => console.error(`Restaurant name update fail`, e))
  })

  return (
    <div class="p-8">
      <H1>{props.restaurant.name}</H1>
      <form onSubmit={formNoop}>
        <TextInput label="Name" control={form.controls.name} />
        {/* <Select control={form.controls.cityId} options={availableCities()} /> */}
      </form>
    </div>
  )
}
