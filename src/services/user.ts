import { api } from './api'

export const UserService = {
  auth: (data: { emailProfessor: string, password: string }) => api.post('/auth/professor/login', data, {
    headers: {
      'Content-Type': 'application/json',
    },
    data
  }),
}