import { JSX, mergeProps, splitProps } from 'solid-js'
import { H1 } from './Typography/Headers'
import { A } from '@solidjs/router'
import { HOME } from '../root/routes'

export default function Error404(props: { title?: string }): JSX.Element {
  let [local, rest] = splitProps(
    mergeProps(
      {
        title: 'Not Found',
        message: (
          <p>
            This item does not exist. Try going <A href={HOME}>home</A>
          </p>
        ),
      },
      props,
    ),
    ['title', 'message'],
  )
  return (
    <div>
      <H1>{local.title}</H1>
      {local.message}
    </div>
  )
}
