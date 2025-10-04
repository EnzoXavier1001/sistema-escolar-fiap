import { viaCep } from './viaCep'

export const AddressService = {
  getByCep: (cep: string) => viaCep.get(`${cep}/json/`),
}