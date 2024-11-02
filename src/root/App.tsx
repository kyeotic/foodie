import { ErrorBoundary, JSX, onMount } from 'solid-js'
import { MODAL_ROOT_ID } from '../components/Modal/Modal'
import { useNavigate, useRoutes } from '@solidjs/router'
import { Toaster } from 'solid-toast'

import NavBar from './NavBar'
import Auth from '../auth/Auth'
import { routes } from './routes'
import { DbProvider } from '../db/context'
import { StoresProvider } from '../db/store'
import { MapsProvider } from '../components/Maps/api'

export default function Root() {
  const Routes = useRoutes(routes)

  return (
    <ErrorBoundary fallback={(err) => err}>
      <div class="w-full flex flex-col min-h-screen max-h-screen">
        <NavBar />
        <main class="w-full max-h-full p-4 flex-grow overflow-scroll flex flex-col">
          <Auth>
            <DbProvider>
              <StoresProvider>
                <MapsProvider>
                  <Routes />
                </MapsProvider>
              </StoresProvider>
            </DbProvider>
          </Auth>
        </main>
        {/* <Footer /> */}
        <Toaster position="bottom-right" />
        <div id={MODAL_ROOT_ID} />
      </div>
    </ErrorBoundary>
  )
}
