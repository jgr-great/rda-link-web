import { adminHandlers } from './admin'
import { identityHandlers } from './identity'

export const handlers = [
  ...adminHandlers,
  ...identityHandlers,
]
