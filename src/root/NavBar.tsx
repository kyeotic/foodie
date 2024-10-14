import { A } from '@solidjs/router'
import { USER_SECURITY, UTIL } from './routes'

export default function NavBar() {
  return (
    <nav
      class={`
      px-8 flex-none h-12
      flex gap-1 w-full justify-between items-center
      text-white drop-shadow-md
      bg-gradient-to-r from-zinc-800 to-green-500 py-1
    `}
    >
      <A href="/" class="flex gap-2 justify-center items-center">
        <img
          class="flex-0 h-7 object-cover"
          src="/apple-touch-icon.png"
          alt="home"
        />
        <span class="flex-0 font-bold text-xl">Home</span>
      </A>

      <div class="flex gap-4">
        {/* <A href={UTIL}>
          <span class="flex-0 font-bold">Util</span>
        </A> */}
        <A href={USER_SECURITY}>
          <i class="fa-solid fa-user pr-2" />
          <span class="flex-0 font-bold">Profile</span>
        </A>
      </div>
    </nav>
  )
}
