import axios from 'axios'

export const endpoint = axios.create({
    baseURL: 'http://18.218.73.94/api/'
})