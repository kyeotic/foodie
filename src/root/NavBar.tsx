import { A } from '@solidjs/router'
import { CITIES, TAGS, TEAMS, USER_SECURITY, UTIL } from './routes'
import { ThemeToggle } from '../components'

export default function NavBar() {
  const navLinkClass = 'flex gap-2 justify-center items-center'
  const navActiveClass = 'text-emerald-200'
  return (
    <nav
      class={`
        flex flex-none gap-1 w-full justify-between items-center 
      px-8  h-12
      text-white drop-shadow-md py-1
      bg-green-500 dark:bg-green-950
    `}
    >
      <div class="flex gap-4">
        <A href="/" class={navLinkClass} activeClass={navActiveClass} end>
          <img
            class="flex-0 h-7 object-cover"
            src="/apple-touch-icon.png"
            alt="home"
          />
          <span class="flex-0 font-bold text-xl">Home</span>
        </A>

        <A href={CITIES} class={navLinkClass} activeClass={navActiveClass}>
          <i class="fa-solid fa-city" />
          <span class="flex-0 font-bold text-xl">Cities</span>
        </A>

        <A href={TAGS} class={navLinkClass} activeClass={navActiveClass}>
          <i class="fa-solid fa-tag" />
          <span class="flex-0 font-bold text-xl">Tags</span>
        </A>

        <A href={TEAMS} class={navLinkClass} activeClass={navActiveClass}>
          <i class="fa-solid fa-people-group" />
          <span class="flex-0 font-bold text-xl">Teams</span>
        </A>
      </div>

      <div class="flex gap-4">
        <ThemeToggle />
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
