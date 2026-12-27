import type { ReactNode } from "react"
import { QueryClientProvider } from "@tanstack/react-query"
import { render } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { Provider } from "react-redux"
import { MemoryRouter, useLocation } from "react-router-dom"

import { queryClient } from "@/api/query-client"
import { store } from "@/store/store"

// eslint-disable-next-line react-refresh/only-export-components -- a test helper, never hot-reloaded
function CurrentPath() {
  const { pathname, search } = useLocation()
  return <output data-testid="path">{pathname + search}</output>
}

/** Renders with the app's providers at `path`. The current URL is in the "path" test id. */
export function renderApp(ui: ReactNode, path = "/") {
  const user = userEvent.setup()
  render(
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[path]}>
          {ui}
          <CurrentPath />
        </MemoryRouter>
      </QueryClientProvider>
    </Provider>,
  )
  return user
}
