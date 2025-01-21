/* @refresh reload */
import './index.css'
import { render } from 'solid-js/web'
import { supabase } from './auth/supabase'
import { SupabaseProvider } from './auth/SupabaseProvider'

import App from './root/App'

render(
  () => (
    <SupabaseProvider client={supabase}>
      <App />
    </SupabaseProvider>
  ),
  document.getElementById('root') as HTMLElement,
)
