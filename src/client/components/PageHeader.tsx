import { JSX, Show } from 'solid-js'
import { H1 } from './Typography/Headers'
import { A } from '@solidjs/router'
import { buttonStyle } from './Button/Button'

export default function PageHeader(props: {
  title: string
  actionHref?: string
  action?: JSX.Element
}): JSX.Element {
  return (
    <div class="flex flex-row items-center">
      <H1 class="grow">{props.title}</H1>
      <div class="block text-base ml-2 grow-0">
        <Show
          when={props.action}
          fallback={
            <A
              href={props.actionHref ?? 'missing action href'}
              class={buttonStyle({ primary: true })}
            >
              New <i class="fa-solid fa-plus" />
            </A>
          }
        >
          {props.action}
        </Show>
      </div>
    </div>
  )
}
