import { JSX } from 'solid-js'

export default function Swatch(props: { color: string }): JSX.Element {
  return <i class="fa-solid fa-square text-xl" style={{ color: props.color }} />
}
