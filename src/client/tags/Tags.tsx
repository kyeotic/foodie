import { JSX } from 'solid-js'
import { useStores } from '../data/stores'

export default function Tags(props: { ids: string[] }): JSX.Element {
  const { tags: store } = useStores()
  return <>{store.namesById(props.ids).join(', ')}</>
}
