import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080'

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export const getZipTemp = async () => {
  try {
    const response = await api.get('/zip/temperature')
    return response.data
  } catch (error) {
    console.error('Error fetching zip temperature data:', error)
    throw error
  }
}

export const getZipTempFluct = async () => {
  try {
    const response = await api.get('/price_trends/extreme_temperature')
    return response.data
  } catch (error) {
    console.error('Error fetching zip temperature fluctuation data:', error)
    throw error
  }
}

export const searchProperties = async (filters: {
  location?: string
  priceMin?: number
  priceMax?: number
  bedrooms?: number
  bathrooms?: number
  tempMin?: number
  tempMax?: number
  precipitation?: number
}) => {
  try {
    const response = await api.get('/search', { params: filters })
    return response.data
  } catch (error) {
    console.error('Error searching properties:', error)
    throw error
  }
}

export default api 