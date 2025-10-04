import axios from 'axios'

export const api = axios.create({
    baseURL: 'http://18.218.73.94/api/'
})