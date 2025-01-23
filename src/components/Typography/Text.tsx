import classnames from 'classnames'
import { splitProps, type JSX, type ParentProps } from 'solid-js'
import { bodyStyle } from './font'

type Props = ParentProps & { class?: string }

export function Text(props: Props): JSX.Element {
  const [local, rest] = splitProps(props, ['class'])
  return <span class={classnames(local.class, bodyStyle())} {...rest} />
}

export function Paragraph(props: Props): JSX.Element {
  const [local, rest] = splitProps(props, ['class'])
  return <span class={classnames(local.class, 'mb-2', bodyStyle())} {...rest} />
}
