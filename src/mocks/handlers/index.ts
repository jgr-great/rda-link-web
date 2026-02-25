import { adminHandlers } from './admin'
import { identityHandlers } from './identity'
import { nodesHandlers } from './nodes'
import { didHandlers } from './did'
import { federationHandlers } from './federation'
import { uploadHandlers } from './upload'
import { capabilitiesHandlers } from './capabilities'
import { endorsementsHandlers } from './endorsements'
import { assetsHandlers } from './assets'

export const handlers = [
  ...adminHandlers,
  ...identityHandlers,
  ...nodesHandlers,
  ...didHandlers,
  ...federationHandlers,
  ...uploadHandlers,
  ...capabilitiesHandlers,
  ...endorsementsHandlers,
  ...assetsHandlers,
]
