import { A } from '@solidjs/router'
import { createSignal, For, JSX } from 'solid-js'
import classnames from 'classnames'

import { CITIES, TAGS, TEAMS, USER_SECURITY } from './routes'
import { ThemeToggle } from '../components'

const navLinks = [
  { title: 'Cities', href: CITIES, icon: 'fa-city' },
  { title: 'Tags', href: TAGS, icon: 'fa-tag' },
  { title: 'Teams', href: TEAMS, icon: 'fa-people-group' },
]

const navLinkClass = 'flex gap-2 justify-center items-center'
const navActiveClass = 'text-emerald-800 dark:text-emerald-300'

const menuLinkClass =
  'block py-2 px-3 border-b border-gray-100 hover:bg-gray-50 md:hover:bg-transparent md:border-0 md:p-0 dark:hover:bg-gray-700 md:dark:hover:bg-transparent dark:border-gray-700'
const menuActiveClass =
  'dark:hover:bg-gray-700 md:dark:hover:bg-transparent dark:border-gray-700'

export default function NavBar() {
  const [isMenuOpen, setMenuOpen] = createSignal(false)
  function toggleMenu() {
    setMenuOpen(!isMenuOpen())
  }
  return (
    <nav
      class={`
      flex flex-wrap items-center justify-between w-full z-2
      gap-1 h-12 py-1
      text-gray-200 dark:text-white
      drop-shadow-md 
      bg-green-500 dark:bg-green-950
    `}
    >
      <div class="flex gap-4 px-4">
        <A href="/" class={navLinkClass} activeClass={navActiveClass} end>
          <img
            class="flex-0 h-7 object-cover"
            src="/apple-touch-icon.png"
            alt="home"
          />
          <span class="flex-0 font-bold text-xl">Home</span>
        </A>
        <div class="hidden sm:flex gap-4">
          <For each={navLinks}>
            {(link) => (
              <A
                href={link.href}
                class={navLinkClass}
                activeClass={navActiveClass}
              >
                <i class={`fa-solid ${link.icon}`} />
                <span class="flex-0 font-bold text-xl">{link.title}</span>
              </A>
            )}
          </For>
        </div>
      </div>

      <div class="flex gap-4 items-center px-4">
        <ThemeToggle />
        <div class="hidden sm:block">
          <ProfileLink />
        </div>
        {/* <A href={UTIL}>
          <span class="flex-0 font-bold">Util</span>
        </A> */}

        <div class="flex sm:hidden">
          <button
            data-collapse-toggle="mega-menu"
            type="button"
            class="inline-flex items-center p-2 w-10 h-10 justify-center text-sm text-gray-500 rounded-lg md:hidden hover:bg-gray-100 focus:outline-none focus:ring-2 focus:ring-gray-200 dark:text-gray-400 dark:hover:bg-gray-700 dark:focus:ring-gray-600"
            aria-controls="mega-menu"
            aria-expanded="false"
            onclick={toggleMenu}
          >
            <span class="sr-only">Open main menu</span>
            <svg
              class="w-5 h-5"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 17 14"
            >
              <path
                stroke="currentColor"
                stroke-linecap="round"
                stroke-linejoin="round"
                stroke-width="2"
                d="M1 1h15M1 7h15M1 13h15"
              />
            </svg>
          </button>
        </div>
      </div>

      <div
        id="mega-menu"
        onclick={() => setMenuOpen(false)}
        class={classnames(
          'items-center justify-between w-full min-w-screen flex order-1 bg-sky-500',
          { hidden: !isMenuOpen() },
        )}
      >
        <ul class="flex flex-col mt-4 font-medium flex-row mt-0 w-full">
          <For each={navLinks}>
            {(link) => (
              <li>
                <A
                  href={link.href}
                  class={menuLinkClass}
                  activeClass={menuActiveClass}
                >
                  <i class={`fa-solid ${link.icon}`} />
                  <span class="flex-0 font-bold text-xl  pl-2">
                    {link.title}
                  </span>
                </A>
              </li>
            )}
          </For>
          <li>
            <ProfileLink isMenu />
          </li>
        </ul>
      </div>
    </nav>
  )
}

function ProfileLink(props: { isMenu?: boolean }): JSX.Element {
  return (
    <A
      href={USER_SECURITY}
      class={props.isMenu ? menuLinkClass : ''}
      activeClass={props.isMenu ? menuActiveClass : ''}
    >
      <i class="fa-solid fa-user pr-2 h-full" />
      <span
        class={classnames('flex-0 font-bold  pl-2', {
          'text-xl': props.isMenu,
        })}
      >
        Profile
      </span>
    </A>
  )
}
