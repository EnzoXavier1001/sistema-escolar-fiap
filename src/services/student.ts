import { api } from './api'

const endpoint = '/alunos';

export const StudentService = {
  getAll: () => api.get(endpoint),
  create: (data: any, token: string) => api.post(endpoint, data, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }),
  getById: (id: string) => api.get(`${endpoint}/${id}`, {
    headers: {
      'Content-Type': 'application/json',   
    }}),
  update: (id: string, data: any, token: string) => api.put(`${endpoint}/${id}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    data
  }),
  delete: (id: string, token: string) => api.delete(`${endpoint}/${id}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }),
}