import { type JSX, splitProps, mergeProps } from 'solid-js'
import classnames from 'classnames'

interface IconButtonProps {
  icon: string
  small?: boolean
}

export function iconButtonStyle(
  props: IconButtonProps,
  ...classes: string[]
): string {
  return classnames(
    'text-white font-bold rounded-sm inline-block cursor-pointer touch-manipulation',
    'hover:bg-slate-700',
    props.small ? 'py-1 px-2' : 'py-2 px-4',
    ...classes,
  )
}

export default function IconButton(
  props: JSX.ButtonHTMLAttributes<HTMLButtonElement> & IconButtonProps,
): JSX.Element {
  let [local, rest] = splitProps(
    mergeProps(
      { type: 'button' as JSX.ButtonHTMLAttributes<HTMLButtonElement>['type'] },
      props,
    ),
    ['class', 'icon', 'small'],
  )
  return (
    <button {...rest} class={classnames(local.class, iconButtonStyle(local))}>
      <i class={local.icon} />
    </button>
  )
}
