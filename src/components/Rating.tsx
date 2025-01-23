import { Index, JSX } from 'solid-js'
import classnames from 'classnames'
import { range } from 'lodash'

const noop = () => null

export default function Rating(props: {
  value: number
  onChange?: (value: number) => void
}): JSX.Element {
  return (
    <div class="flex items-center">
      <Index each={range(0, 5)}>
        {(i) => (
          <Star
            fill={i() <= props.value}
            onClick={props.onChange ? () => props.onChange?.(i()) : noop}
          />
        )}
      </Index>
    </div>
  )
}

function Star(props: { fill: boolean; onClick: () => void }): JSX.Element {
  return (
    <svg
      onClick={props.onClick}
      class={classnames(
        'w-5 h-5 ms-1',
        props.fill ? 'text-yellow-300' : 'text-gray-300 dark:text-gray-500',
        { 'cursor-pointer': props.onClick !== noop },
      )}
      aria-hidden="true"
      xmlns="http://www.w3.org/2000/svg"
      fill="currentColor"
      viewBox="0 0 22 20"
    >
      <path d="M20.924 7.625a1.523 1.523 0 0 0-1.238-1.044l-5.051-.734-2.259-4.577a1.534 1.534 0 0 0-2.752 0L7.365 5.847l-5.051.734A1.535 1.535 0 0 0 1.463 9.2l3.656 3.563-.863 5.031a1.532 1.532 0 0 0 2.226 1.616L11 17.033l4.518 2.375a1.534 1.534 0 0 0 2.226-1.617l-.863-5.03L20.537 9.2a1.523 1.523 0 0 0 .387-1.575Z" />
    </svg>
  )
}
