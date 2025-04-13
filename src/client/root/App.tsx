import { ErrorBoundary, JSX, onMount, ParentProps } from 'solid-js'
import { MODAL_ROOT_ID } from '../components/Modal/Modal'
import { Toaster } from 'solid-toast'

import NavBar from './NavBar'
import Auth from '../auth/Auth'
import { Routes } from './routes'
import { StoresProvider, useStores } from '../data/stores'
import { MapsProvider } from '../components/Maps/api'
import { TrpcProvider } from '../data/trpc'

export default function Root() {
  return <Routes root={App} />
}

function App(props: ParentProps): JSX.Element {
  return (
    <ErrorBoundary fallback={(err) => err}>
      <div class="w-full flex flex-col min-h-screen max-h-screen">
        <NavBar />
        {/* The z-1 and relative classes here are used to allow the nav bar to sit in its own stacking context, above the app body */}
        <main class="w-full max-h-full p-4 grow overflow-scroll flex flex-col z-1 relative">
          <Auth>
            <TrpcProvider>
              <StoresProvider>
                <MapsProvider>{props.children}</MapsProvider>
              </StoresProvider>
            </TrpcProvider>
          </Auth>
        </main>
        {/* <Footer /> */}
        <Toaster position="bottom-right" />
        <div id={MODAL_ROOT_ID} />
      </div>
    </ErrorBoundary>
  )
}
