import axios from 'axios'

const API_BASE_URL = 'http://localhost:8080' // local backend

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

interface ZipTempData {
  zip_code: string
  avg_temperature: number
  city: string
  state_name: string
}

interface ClimateZoneData {
  zip_code: string
  period_begin: string
  period_end: string
  new_listings: number | null
  avg_temp: number
  total_prcp: number
}

// Q1: get zip codes by temp
export const getZipTemp = async (page = 1, pageSize = 100): Promise<ZipTempData[]> => {
  try {
    const response = await api.get('/zip_avg_temp', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching zip temperature data:', error)
    throw error
  }
}

// Q2: weather correlation data
export const getWeatherCorrelation = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/weather_correlation', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching weather correlation data:', error)
    throw error
  }
}

// Q3: precipitation zones
export const getPrecipitationZones = async (lower = 0.1, upper = 0.3, page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/weather_median_correlation', { 
      params: { lower, upper, page, page_size: pageSize } 
    })
    return response.data
  } catch (error) {
    console.error('Error fetching precipitation zones data:', error)
    throw error
  }
}

// Q4: affordable climate areas
export const getAffordableClimate = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/affordable_areas/climate', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching affordable climate data:', error)
    throw error
  }
}

// Q5: weather safety data
export const getWeatherSafety = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/areas/weather_safety', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching weather safety data:', error)
    throw error
  }
}

// Q6: consistently appreciating areas
export const getConsistentlyAppreciatingAreas = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/investment/consistently_appreciating_areas', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching appreciating areas data:', error)
    throw error
  }
}

// Q7: affordable climate (alt view)
export const getAffordableClimateAlt = async (page = 1, pageSize = 20) => {
  try {
    const response = await api.get('/affordable/climate', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching alternative affordable climate data:', error)
    throw error
  }
}

// Q8: climate zone data
export const getClimateZone = async (page = 1, pageSize = 100): Promise<ClimateZoneData[]> => {
  try {
    const response = await api.get('/season/climate_zone', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching climate zone data:', error)
    throw error
  }
}

// Q9: zip temp fluctuations
export const getZipTempFluct = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/price_trends/extreme_temperature', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching zip temperature fluctuation data:', error)
    throw error
  }
}

// Q10: weather market volatility
export const getWeatherMarketVolatility = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/weather_market_volatility', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching weather market volatility data:', error)
    throw error
  }
}

// Q11: opportunity zones
export const getOpportunityZones = async (page = 1, pageSize = 100) => {
  try {
    const response = await api.get('/opportunity_zones', { params: { page, page_size: pageSize } })
    return response.data
  } catch (error) {
    console.error('Error fetching opportunity zones data:', error)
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