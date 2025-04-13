import { A } from '@solidjs/router'
import { JSX, mergeProps } from 'solid-js'
import { bodyStyle } from './Typography/font'

const appleMapBase = 'https://maps.apple.com/'
const googleMapBase = 'https://google.com/maps/search/'

export default function MapLink(props: {
  google?: boolean
  apple?: boolean
  address?: string

  label?: string
}): JSX.Element {
  const local = mergeProps({ google: false, apple: false }, props)
  if (local.apple && local.google)
    throw new Error('MapLink must be either Apple or Google, not both')

  const url = () => (local.google ? googleMapBase : appleMapBase)
  const params = () => {
    const query = new URLSearchParams()
    if (local.google) {
      return `api=1&query=${encodeURIComponent(props.address)}`
    } else {
      query.set('address', props.address)
    }
    return query.toString()
  }
  return (
    <A href={`${url()}?${params()}`} class={bodyStyle()}>
      {props.label ?? 'Open in Maps'}
    </A>
  )
}
