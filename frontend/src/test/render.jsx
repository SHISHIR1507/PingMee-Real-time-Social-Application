import { render } from '@testing-library/react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Routes, Route } from 'react-router'

export function makeQueryClient() {
  return new QueryClient({ defaultOptions: { queries: { retry: false }, mutations: { retry: false } } })
}

// Renders `ui` inside the app's providers. With `path`, the element is mounted on
// that route pattern so useParams works; `route` is the URL to start at.
export function renderWithProviders(ui, { route = '/', path, queryClient = makeQueryClient() } = {}) {
  const content = path ? (
    <Routes>
      <Route path={path} element={ui} />
      <Route path="*" element={<div>navigated away</div>} />
    </Routes>
  ) : ui
  return {
    queryClient,
    ...render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter initialEntries={[route]}>{content}</MemoryRouter>
      </QueryClientProvider>
    ),
  }
}
