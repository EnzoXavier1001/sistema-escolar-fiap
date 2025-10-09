import { api } from './api'

const endpoint = '/push'

export const PushesService = {
  getAll: (token: string) =>
    api.get(endpoint, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),

  create: (data: any, token: string) =>
    api.post(endpoint, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),

  createPushEmergency: (data: any, token: string) =>
    api.post(`${endpoint}/emergency`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),

  getById: (id: string, token: string) =>
    api.get(`${endpoint}/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),

  update: (id: string, data: any, token: string) =>
    api.put(`${endpoint}/${id}`, data, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),

  delete: (id: string, token: string) =>
    api.delete(`${endpoint}/${id}`, {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }),
}
