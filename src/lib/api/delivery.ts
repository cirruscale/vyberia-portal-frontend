import { api } from './client'
import type { ApiResponse, DeliveryRate, DeliveryZone } from '../types'

export type DeliveryRateInput = { zone: DeliveryZone; max_weight_grams: number; charge: number }

export const deliveryRates = {
  list: () => api.get<ApiResponse<DeliveryRate[]>>('/api/v1/delivery-rates'),
}

export const cmsDeliveryRates = {
  list: () =>
    api.get<ApiResponse<DeliveryRate[]>>('/api/v1/cms/delivery-rates', { auth: true, cms: true }),
  create: (data: DeliveryRateInput) =>
    api.post<ApiResponse<DeliveryRate>>('/api/v1/cms/delivery-rates', data, { auth: true, cms: true }),
  update: (id: string, data: DeliveryRateInput) =>
    api.put<ApiResponse<DeliveryRate>>(`/api/v1/cms/delivery-rates/${id}`, data, { auth: true, cms: true }),
  delete: (id: string) =>
    api.delete<ApiResponse<null>>(`/api/v1/cms/delivery-rates/${id}`, { auth: true, cms: true }),
}
