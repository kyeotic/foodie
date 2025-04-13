import { bodyStyle } from '../components/Typography/font'
import { useStores } from '../data/stores'

export default function UserProfile() {
  const { users } = useStores()
  return (
    <div class={bodyStyle()}>
      <pre>{JSON.stringify(users.self, null, 2)}</pre>
    </div>
  )
}
