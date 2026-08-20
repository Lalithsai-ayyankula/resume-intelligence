import { apiClient } from './client'
import type { HealthStatus } from '@/types/common'

export const healthApi = {
  check: () => apiClient.get<HealthStatus>('/api/health', { timeoutMs: 5000 }),
}
