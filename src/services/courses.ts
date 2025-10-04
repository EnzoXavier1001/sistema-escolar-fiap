import { api } from './api'

const endpoint = '/cursos';

export const CourseService = {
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
   update: (id: string, data: any, token: string) => {
  console.log(token);

  return api.put(
    `${endpoint}/${id}`,
    data,
    {
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
    }
  );
},


  delete: (id: string, token: string) => api.delete(`${endpoint}/${id}`, {
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  }),
}