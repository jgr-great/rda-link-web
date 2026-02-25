import type { KYCStatusResponse, ExpertStatusResponse } from '@/api/types'

export let mockKYCStatus: KYCStatusResponse = { status: 'NONE' }
export let mockExpertStatus: ExpertStatusResponse = { status: 'NONE' }

export function setMockKYCStatus(status: KYCStatusResponse) {
  mockKYCStatus = status
}

export function setMockExpertStatus(status: ExpertStatusResponse) {
  mockExpertStatus = status
}

export function resetMockCapabilities() {
  mockKYCStatus = { status: 'NONE' }
  mockExpertStatus = { status: 'NONE' }
}
