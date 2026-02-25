import { beforeAll, afterEach, afterAll } from 'vitest'
import { setupServer } from 'msw/node'
import { handlers } from './handlers/index'
import { resetMockIdentityData, initMockIdentityData } from './data/identity'

export const server = setupServer(...handlers)

export function setupMockForTests() {
  beforeAll(() => server.listen({ onUnhandledRequest: 'error' }))
  afterEach(() => server.resetHandlers())
  afterAll(() => server.close())
}

export function resetAndInitMockData() {
  resetMockIdentityData()
  initMockIdentityData()
}
